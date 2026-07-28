"""Little-endian NBT writer and a .mcstructure builder.

Bedrock structure files are little-endian NBT.  Nothing in the standard library
speaks that dialect, so we implement the slice of it we need: the tag types used
by `.mcstructure`, plus a small voxel-canvas API the structure recipes build on.
"""

from __future__ import annotations

import struct

TAG_END = 0
TAG_BYTE = 1
TAG_SHORT = 2
TAG_INT = 3
TAG_LONG = 4
TAG_FLOAT = 5
TAG_DOUBLE = 6
TAG_BYTE_ARRAY = 7
TAG_STRING = 8
TAG_LIST = 9
TAG_COMPOUND = 10
TAG_INT_ARRAY = 11

# Block state version stamp written into every palette entry (1.21.0.1).
BLOCK_VERSION = (1 << 24) | (21 << 16) | (0 << 8) | 1


# ---------------------------------------------------------------------------
# typed wrappers -- python types alone cannot express byte/short/float/long
# ---------------------------------------------------------------------------


class _Typed:
    __slots__ = ("v",)

    def __init__(self, v):
        self.v = v


class Byte(_Typed):
    tag = TAG_BYTE


class Short(_Typed):
    tag = TAG_SHORT


class Int(_Typed):
    tag = TAG_INT


class Long(_Typed):
    tag = TAG_LONG


class Float(_Typed):
    tag = TAG_FLOAT


class Double(_Typed):
    tag = TAG_DOUBLE


class IntArray(_Typed):
    tag = TAG_INT_ARRAY


class ByteArray(_Typed):
    tag = TAG_BYTE_ARRAY


class List:
    """Explicitly typed list; needed because an empty list still needs a type."""

    __slots__ = ("items", "elem_tag")
    tag = TAG_LIST

    def __init__(self, items, elem_tag=None):
        self.items = list(items)
        if elem_tag is None:
            elem_tag = _tag_of(self.items[0]) if self.items else TAG_END
        self.elem_tag = elem_tag


def _tag_of(v):
    if isinstance(v, _Typed):
        return v.tag
    if isinstance(v, List):
        return TAG_LIST
    if isinstance(v, bool):
        return TAG_BYTE
    if isinstance(v, int):
        return TAG_INT
    if isinstance(v, float):
        return TAG_FLOAT
    if isinstance(v, str):
        return TAG_STRING
    if isinstance(v, dict):
        return TAG_COMPOUND
    if isinstance(v, (list, tuple)):
        return TAG_LIST
    raise TypeError("unsupported NBT value: %r" % (v,))


def _w_string(out, s):
    b = s.encode("utf8")
    out += struct.pack("<H", len(b))
    out += b


def _w_payload(out, v):
    t = _tag_of(v)
    if isinstance(v, _Typed):
        raw = v.v
    else:
        raw = v
    if t == TAG_BYTE:
        out += struct.pack("<b", ((int(raw) + 128) % 256) - 128)
    elif t == TAG_SHORT:
        out += struct.pack("<h", int(raw))
    elif t == TAG_INT:
        out += struct.pack("<i", int(raw))
    elif t == TAG_LONG:
        out += struct.pack("<q", int(raw))
    elif t == TAG_FLOAT:
        out += struct.pack("<f", float(raw))
    elif t == TAG_DOUBLE:
        out += struct.pack("<d", float(raw))
    elif t == TAG_STRING:
        _w_string(out, raw)
    elif t == TAG_BYTE_ARRAY:
        out += struct.pack("<i", len(raw))
        out += bytes(bytearray(x & 0xFF for x in raw))
    elif t == TAG_INT_ARRAY:
        out += struct.pack("<i", len(raw))
        for x in raw:
            out += struct.pack("<i", int(x))
    elif t == TAG_LIST:
        if isinstance(v, List):
            items, elem = v.items, v.elem_tag
        else:
            items = list(raw)
            elem = _tag_of(items[0]) if items else TAG_END
        out += struct.pack("<b", elem)
        out += struct.pack("<i", len(items))
        for it in items:
            _w_payload(out, it)
    elif t == TAG_COMPOUND:
        for k, val in raw.items():
            out += struct.pack("<b", _tag_of(val))
            _w_string(out, k)
            _w_payload(out, val)
        out += struct.pack("<b", TAG_END)
    else:
        raise TypeError("cannot write tag %s" % t)


def dumps(root, name=""):
    out = bytearray()
    out += struct.pack("<b", TAG_COMPOUND)
    _w_string(out, name)
    _w_payload(out, root)
    return bytes(out)


# ---------------------------------------------------------------------------
# structure canvas
# ---------------------------------------------------------------------------


class Structure:
    """A mutable voxel volume that serialises to `.mcstructure`.

    Coordinates are local: (0,0,0) is the north-west-bottom corner.  Layer 0 is
    the block layer, layer 1 is the "extra" layer used for waterlogging.
    """

    def __init__(self, sx, sy, sz):
        self.sx, self.sy, self.sz = sx, sy, sz
        self.n = sx * sy * sz
        self.palette = []          # list of (name, states-tuple)
        self.pal_index = {}
        self.layer0 = [-1] * self.n
        self.layer1 = [-1] * self.n
        self.block_entities = {}   # flat index -> compound
        self.entities = []
        self.air = self.pid("minecraft:air")

    # -- palette ------------------------------------------------------------
    def pid(self, name, states=None):
        states = states or {}
        key = (name, tuple(sorted((k, str(type(v)), str(v.v if isinstance(v, _Typed) else v))
                                  for k, v in states.items())))
        if key in self.pal_index:
            return self.pal_index[key]
        self.pal_index[key] = len(self.palette)
        self.palette.append((name, states))
        return self.pal_index[key]

    # -- addressing ---------------------------------------------------------
    def idx(self, x, y, z):
        return (x * self.sy + y) * self.sz + z

    def inside(self, x, y, z):
        return 0 <= x < self.sx and 0 <= y < self.sy and 0 <= z < self.sz

    # -- placement ----------------------------------------------------------
    def set(self, x, y, z, block, states=None, layer=0):
        if not self.inside(x, y, z):
            return
        pid = block if isinstance(block, int) else self.pid(block, states)
        (self.layer0 if layer == 0 else self.layer1)[self.idx(x, y, z)] = pid

    def get(self, x, y, z):
        if not self.inside(x, y, z):
            return -1
        return self.layer0[self.idx(x, y, z)]

    def fill(self, x0, y0, z0, x1, y1, z1, block, states=None, layer=0):
        pid = block if isinstance(block, int) else self.pid(block, states)
        for x in range(min(x0, x1), max(x0, x1) + 1):
            for y in range(min(y0, y1), max(y0, y1) + 1):
                for z in range(min(z0, z1), max(z0, z1) + 1):
                    self.set(x, y, z, pid, layer=layer)

    def hollow(self, x0, y0, z0, x1, y1, z1, block, states=None):
        """Shell only -- walls, floor and ceiling of a box."""
        pid = self.pid(block, states) if not isinstance(block, int) else block
        for x in range(min(x0, x1), max(x0, x1) + 1):
            for y in range(min(y0, y1), max(y0, y1) + 1):
                for z in range(min(z0, z1), max(z0, z1) + 1):
                    on_edge = x in (x0, x1) or y in (y0, y1) or z in (z0, z1)
                    if on_edge:
                        self.set(x, y, z, pid)

    def walls(self, x0, y0, z0, x1, y1, z1, block, states=None):
        pid = self.pid(block, states) if not isinstance(block, int) else block
        for x in range(min(x0, x1), max(x0, x1) + 1):
            for y in range(min(y0, y1), max(y0, y1) + 1):
                for z in range(min(z0, z1), max(z0, z1) + 1):
                    if x in (x0, x1) or z in (z0, z1):
                        self.set(x, y, z, pid)

    def frame(self, x0, y0, z0, x1, y1, z1, block, states=None):
        """Only the 12 edges of the box."""
        pid = self.pid(block, states) if not isinstance(block, int) else block
        for x in range(min(x0, x1), max(x0, x1) + 1):
            for y in range(min(y0, y1), max(y0, y1) + 1):
                for z in range(min(z0, z1), max(z0, z1) + 1):
                    e = (x in (x0, x1)) + (y in (y0, y1)) + (z in (z0, z1))
                    if e >= 2:
                        self.set(x, y, z, pid)

    def cylinder(self, cx, cz, r, y0, y1, block, states=None, hollow=False):
        pid = self.pid(block, states) if not isinstance(block, int) else block
        for y in range(y0, y1 + 1):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                for z in range(int(cz - r) - 1, int(cz + r) + 2):
                    d = ((x - cx) ** 2 + (z - cz) ** 2) ** 0.5
                    if d <= r and (not hollow or d >= r - 1.0):
                        self.set(x, y, z, pid)

    def dome(self, cx, cy, cz, r, block, states=None, half=True):
        pid = self.pid(block, states) if not isinstance(block, int) else block
        for y in range(int(cy - (0 if half else r)), int(cy + r) + 1):
            for x in range(int(cx - r), int(cx + r) + 1):
                for z in range(int(cz - r), int(cz + r) + 1):
                    d = ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) ** 0.5
                    if r - 1.0 <= d <= r:
                        self.set(x, y, z, pid)

    def clear(self, x0, y0, z0, x1, y1, z1):
        self.fill(x0, y0, z0, x1, y1, z1, self.air)

    # -- fixtures -----------------------------------------------------------
    def loot_chest(self, x, y, z, loot_table, facing=3):
        """Chest whose contents roll from a loot table at generation time."""
        self.set(x, y, z, "minecraft:chest", {"minecraft:cardinal_direction": _facing_name(facing)})
        self.block_entities[self.idx(x, y, z)] = {
            "block_entity_data": {
                "id": "Chest",
                "isMovable": Byte(1),
                "Findable": Byte(0),
                "LootTable": loot_table,
                "LootTableSeed": Int(0),
                "x": Int(x),
                "y": Int(y),
                "z": Int(z),
            }
        }

    def sign(self, x, y, z, text, block="minecraft:oak_standing_sign", states=None):
        self.set(x, y, z, block, states or {"ground_sign_direction": Int(8)})
        self.block_entities[self.idx(x, y, z)] = {
            "block_entity_data": {
                "id": "Sign",
                "isMovable": Byte(1),
                "FrontText": {
                    "HideGlowOutline": Byte(0),
                    "IgnoreLighting": Byte(1),
                    "PersistFormatting": Byte(1),
                    "SignTextColor": Int(-16777216 + 0xFFFFFF),
                    "Text": text,
                    "TextOwner": "",
                },
                "BackText": {
                    "HideGlowOutline": Byte(0),
                    "IgnoreLighting": Byte(1),
                    "PersistFormatting": Byte(1),
                    "SignTextColor": Int(-16777216 + 0xFFFFFF),
                    "Text": "",
                    "TextOwner": "",
                },
                "x": Int(x),
                "y": Int(y),
                "z": Int(z),
            }
        }

    def spawn(self, x, y, z, identifier):
        """Bake a mob into the structure at a local position."""
        self.entities.append(
            {
                "identifier": identifier,
                "Pos": List([Float(x + 0.5), Float(y + 0.01), Float(z + 0.5)], TAG_FLOAT),
                "Rotation": List([Float(0.0), Float(0.0)], TAG_FLOAT),
                "Motion": List([Float(0.0), Float(0.0), Float(0.0)], TAG_FLOAT),
                "OnGround": Byte(1),
                "Persistent": Byte(1),
                "Invulnerable": Byte(0),
                "Air": Short(300),
                "FallDistance": Float(0.0),
                "Fire": Short(0),
                "Chested": Byte(0),
                "Color": Byte(0),
                "Color2": Byte(0),
                "Dead": Byte(0),
                "IsAngry": Byte(0),
                "IsAutonomous": Byte(0),
                "IsBaby": Byte(0),
                "IsEating": Byte(0),
                "IsGliding": Byte(0),
                "IsGlobal": Byte(0),
                "IsIllagerCaptain": Byte(0),
                "IsOrphaned": Byte(0),
                "IsRoaring": Byte(0),
                "IsScared": Byte(0),
                "IsStunned": Byte(0),
                "IsSwimming": Byte(0),
                "IsTamed": Byte(0),
                "IsTrusting": Byte(0),
                "LootDropped": Byte(0),
                "MarkVariant": Int(0),
                "SkinID": Int(0),
                "Strength": Int(0),
                "StrengthMax": Int(0),
                "Variant": Int(0),
            }
        )

    # -- serialise ----------------------------------------------------------
    def to_nbt(self):
        block_palette = []
        for name, states in self.palette:
            block_palette.append(
                {"name": name, "states": states, "version": Int(BLOCK_VERSION)}
            )
        position_data = {}
        for flat, data in self.block_entities.items():
            position_data[str(flat)] = data
        root = {
            "format_version": Int(1),
            "size": List([Int(self.sx), Int(self.sy), Int(self.sz)], TAG_INT),
            "structure_world_origin": List([Int(0), Int(0), Int(0)], TAG_INT),
            "structure": {
                "block_indices": List(
                    [
                        List([Int(v) for v in self.layer0], TAG_INT),
                        List([Int(v) for v in self.layer1], TAG_INT),
                    ],
                    TAG_LIST,
                ),
                "entities": List(self.entities, TAG_COMPOUND),
                "palette": {
                    "default": {
                        "block_palette": List(block_palette, TAG_COMPOUND),
                        "block_position_data": position_data,
                    }
                },
            },
        }
        return root

    def save(self, path):
        with open(path, "wb") as fh:
            fh.write(dumps(self.to_nbt()))


_FACINGS = ["south", "west", "north", "east"]


def _facing_name(i):
    return _FACINGS[i % 4]
