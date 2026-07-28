"""Zero-dependency PNG writer + a tiny raster toolkit.

Everything the add-on ships as art is produced here: armor layers, item icons,
mob skins, particle sprites, block faces and UI glyphs.  No external image
library is required, which keeps the build reproducible anywhere Python runs.
"""

from __future__ import annotations

import hashlib
import math
import struct
import zlib

# ---------------------------------------------------------------------------
# colour helpers
# ---------------------------------------------------------------------------


def hex2rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def rgba(c, a=255):
    if isinstance(c, str):
        r, g, b = hex2rgb(c)
        return (r, g, b, a)
    if len(c) == 3:
        return (c[0], c[1], c[2], a)
    return tuple(c)


def clamp(v, lo=0, hi=255):
    return lo if v < lo else (hi if v > hi else v)


def shade(c, factor):
    """Multiply brightness. factor 1.0 = unchanged."""
    r, g, b, a = rgba(c)
    return (clamp(int(r * factor)), clamp(int(g * factor)), clamp(int(b * factor)), a)


def mix(c1, c2, t):
    r1, g1, b1, a1 = rgba(c1)
    r2, g2, b2, a2 = rgba(c2)
    return (
        clamp(int(r1 + (r2 - r1) * t)),
        clamp(int(g1 + (g2 - g1) * t)),
        clamp(int(b1 + (b2 - b1) * t)),
        clamp(int(a1 + (a2 - a1) * t)),
    )


def luma(c):
    r, g, b, _ = rgba(c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ink(c):
    """Return a dark or light colour that reads on top of `c`."""
    return (12, 12, 16, 255) if luma(c) > 140 else (240, 240, 250, 255)


# ---------------------------------------------------------------------------
# deterministic RNG (so rebuilds are byte-identical)
# ---------------------------------------------------------------------------


class Rng:
    def __init__(self, seed):
        if isinstance(seed, str):
            seed = int(hashlib.sha256(seed.encode("utf8")).hexdigest()[:16], 16)
        self.s = seed & 0xFFFFFFFFFFFFFFFF or 0x9E3779B97F4A7C15

    def next(self):
        # xorshift64*
        x = self.s
        x ^= (x >> 12) & 0xFFFFFFFFFFFFFFFF
        x ^= (x << 25) & 0xFFFFFFFFFFFFFFFF
        x ^= (x >> 27) & 0xFFFFFFFFFFFFFFFF
        self.s = x & 0xFFFFFFFFFFFFFFFF
        return (self.s * 0x2545F4914F6CDD1D) & 0xFFFFFFFFFFFFFFFF

    def rand(self):
        return (self.next() >> 11) / float(1 << 53)

    def randint(self, a, b):
        return a + int(self.rand() * (b - a + 1)) % (b - a + 1)

    def chance(self, p):
        return self.rand() < p

    def pick(self, seq):
        return seq[self.randint(0, len(seq) - 1)]


# ---------------------------------------------------------------------------
# image
# ---------------------------------------------------------------------------


class Img:
    __slots__ = ("w", "h", "px")

    def __init__(self, w, h, fill=(0, 0, 0, 0)):
        self.w = w
        self.h = h
        f = rgba(fill)
        self.px = bytearray(bytes(f) * (w * h))

    # -- primitives ---------------------------------------------------------
    def get(self, x, y):
        if x < 0 or y < 0 or x >= self.w or y >= self.h:
            return (0, 0, 0, 0)
        i = (y * self.w + x) * 4
        return tuple(self.px[i:i + 4])

    def set(self, x, y, c):
        if x < 0 or y < 0 or x >= self.w or y >= self.h:
            return
        i = (y * self.w + x) * 4
        self.px[i:i + 4] = bytes(rgba(c))

    def blend(self, x, y, c):
        """Alpha-composite `c` over the existing pixel."""
        c = rgba(c)
        if c[3] >= 255:
            return self.set(x, y, c)
        if c[3] <= 0:
            return
        d = self.get(x, y)
        a = c[3] / 255.0
        na = c[3] + int(d[3] * (1 - a))
        self.set(
            x,
            y,
            (
                clamp(int(c[0] * a + d[0] * (1 - a))),
                clamp(int(c[1] * a + d[1] * (1 - a))),
                clamp(int(c[2] * a + d[2] * (1 - a))),
                clamp(na),
            ),
        )

    def rect(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.set(xx, yy, c)

    def rect_blend(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.blend(xx, yy, c)

    def outline(self, x, y, w, h, c):
        for xx in range(x, x + w):
            self.set(xx, y, c)
            self.set(xx, y + h - 1, c)
        for yy in range(y, y + h):
            self.set(x, yy, c)
            self.set(x + w - 1, yy, c)

    def line(self, x0, y0, x1, y1, c):
        dx = abs(x1 - x0)
        dy = -abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx + dy
        while True:
            self.set(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy

    def disc(self, cx, cy, r, c, blend=False):
        r2 = r * r
        for yy in range(int(cy - r) - 1, int(cy + r) + 2):
            for xx in range(int(cx - r) - 1, int(cx + r) + 2):
                if (xx - cx) ** 2 + (yy - cy) ** 2 <= r2:
                    (self.blend if blend else self.set)(xx, yy, c)

    def ring(self, cx, cy, r, thickness, c):
        outer = r * r
        inner = max(0.0, r - thickness) ** 2
        for yy in range(int(cy - r) - 1, int(cy + r) + 2):
            for xx in range(int(cx - r) - 1, int(cx + r) + 2):
                d = (xx - cx) ** 2 + (yy - cy) ** 2
                if inner <= d <= outer:
                    self.set(xx, yy, c)

    def tri(self, p0, p1, p2, c):
        xs = [p0[0], p1[0], p2[0]]
        ys = [p0[1], p1[1], p2[1]]
        for yy in range(int(min(ys)), int(max(ys)) + 1):
            for xx in range(int(min(xs)), int(max(xs)) + 1):
                if _in_tri(xx + 0.5, yy + 0.5, p0, p1, p2):
                    self.set(xx, yy, c)

    def blit(self, other, ox, oy, alpha=True):
        for y in range(other.h):
            for x in range(other.w):
                c = other.get(x, y)
                if c[3] == 0:
                    continue
                if alpha:
                    self.blend(ox + x, oy + y, c)
                else:
                    self.set(ox + x, oy + y, c)

    # -- texturing ----------------------------------------------------------
    def noise(self, x, y, w, h, rng, amount=0.09, only_opaque=True):
        """Subtle per-pixel brightness jitter so flat areas read as fabric/metal."""
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                c = self.get(xx, yy)
                if only_opaque and c[3] == 0:
                    continue
                f = 1.0 + (rng.rand() * 2 - 1) * amount
                self.set(xx, yy, shade(c, f))

    def vshade(self, x, y, w, h, top=1.14, bottom=0.78):
        """Vertical light-to-dark gradient over opaque pixels (fakes volume)."""
        for i in range(h):
            f = top + (bottom - top) * (i / max(1, h - 1))
            for xx in range(x, x + w):
                c = self.get(xx, y + i)
                if c[3] == 0:
                    continue
                self.set(xx, y + i, shade(c, f))

    def hshade(self, x, y, w, h, left=1.12, right=0.82):
        for i in range(w):
            f = left + (right - left) * (i / max(1, w - 1))
            for yy in range(y, y + h):
                c = self.get(x + i, yy)
                if c[3] == 0:
                    continue
                self.set(x + i, yy, shade(c, f))

    def edge_darken(self, x, y, w, h, factor=0.7):
        for xx in range(x, x + w):
            for yy in (y, y + h - 1):
                c = self.get(xx, yy)
                if c[3]:
                    self.set(xx, yy, shade(c, factor))
        for yy in range(y, y + h):
            for xx in (x, x + w - 1):
                c = self.get(xx, yy)
                if c[3]:
                    self.set(xx, yy, shade(c, factor))

    def glow(self, cx, cy, r, c, strength=200):
        for yy in range(int(cy - r) - 1, int(cy + r) + 2):
            for xx in range(int(cx - r) - 1, int(cx + r) + 2):
                d = math.hypot(xx - cx, yy - cy)
                if d > r:
                    continue
                a = int(strength * (1.0 - d / r) ** 1.6)
                if a > 2:
                    self.blend(xx, yy, rgba(c, min(255, a)))

    def outline_sprite(self, c=(0, 0, 0, 170)):
        """Add a 1px dark contour around every opaque cluster (icon readability)."""
        add = []
        for y in range(self.h):
            for x in range(self.w):
                if self.get(x, y)[3]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = self.get(x + dx, y + dy)
                    if n[3] > 120:
                        add.append((x, y))
                        break
        for x, y in add:
            self.set(x, y, c)

    def flip_h(self):
        out = Img(self.w, self.h)
        for y in range(self.h):
            for x in range(self.w):
                out.set(self.w - 1 - x, y, self.get(x, y))
        return out

    def copy_region(self, x, y, w, h):
        out = Img(w, h)
        for yy in range(h):
            for xx in range(w):
                out.set(xx, yy, self.get(x + xx, y + yy))
        return out

    def scaled(self, factor):
        out = Img(self.w * factor, self.h * factor)
        for y in range(self.h):
            for x in range(self.w):
                c = self.get(x, y)
                if c[3] == 0:
                    continue
                out.rect(x * factor, y * factor, factor, factor, c)
        return out

    # -- io -----------------------------------------------------------------
    def save(self, path):
        write_png(path, self.w, self.h, self.px)


def _in_tri(px, py, a, b, c):
    def sign(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])

    d1 = sign((px, py), a, b)
    d2 = sign((px, py), b, c)
    d3 = sign((px, py), c, a)
    neg = (d1 < 0) or (d2 < 0) or (d3 < 0)
    pos = (d1 > 0) or (d2 > 0) or (d3 > 0)
    return not (neg and pos)


def write_png(path, w, h, rgba_bytes):
    raw = bytearray()
    stride = w * 4
    for y in range(h):
        raw.append(0)  # filter: none -> tiny files stay tiny, decode is trivial
        raw += rgba_bytes[y * stride:(y + 1) * stride]
    comp = zlib.compress(bytes(raw), 9)

    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", comp)
    png += chunk(b"IEND", b"")
    with open(path, "wb") as fh:
        fh.write(png)
