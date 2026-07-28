"""Procedural art: item icons, armour layers, mob skins, blocks, particles.

Every glyph is drawn from code so the pack has no borrowed assets and rebuilds
byte-identically.  Icons are 16x16, armour layers 64x32, mob skins 64x64
(32x32 for drones/bugs, 64x32 for beasts).
"""

from tools.png import Img, Rng, mix, rgba, shade, contrast_ink

# ---------------------------------------------------------------------------
# 3x5 pixel digits, used for the slot pips on skill icons
# ---------------------------------------------------------------------------
DIGITS = {
    "1": ["010", "110", "010", "010", "111"],
    "2": ["111", "001", "111", "100", "111"],
    "3": ["111", "001", "111", "001", "111"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "111", "001", "111"],
    "6": ["111", "100", "111", "101", "111"],
    "U": ["101", "101", "101", "101", "111"],
}


def draw_digit(img, ch, x, y, c):
    rows = DIGITS.get(ch)
    if not rows:
        return
    for j, row in enumerate(rows):
        for i, v in enumerate(row):
            if v == "1":
                img.set(x + i, y + j, c)


# ---------------------------------------------------------------------------
# glyph vocabulary
# ---------------------------------------------------------------------------


def _bolt_at(img, c, hi, cx=8, cy=8, s=1.0):
    pts = [(0, -6), (-3, 0), (0, 0), (-2, 6), (3, -1), (0, -1)]
    poly = [(cx + int(p[0] * s), cy + int(p[1] * s)) for p in pts]
    img.tri(poly[0], poly[1], poly[2], c)
    img.tri(poly[2], poly[3], poly[4], c)
    img.tri(poly[0], poly[2], poly[5], c)
    img.tri(poly[2], poly[4], poly[5], hi)


def _bolt(img, c, hi, dk):
    _bolt_at(img, c, hi)


def _star_at(img, c, hi, cx=8, cy=8, r=6):
    import math
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.42
        a = math.radians(-90 + i * 36)
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    for i in range(10):
        img.tri((cx, cy), pts[i], pts[(i + 1) % 10], c if i % 2 else hi)


def _star(img, c, hi, dk):
    _star_at(img, c, hi)


def _fist(img, c, hi, dk):
    img.rect(3, 5, 9, 8, c)
    img.rect(3, 5, 9, 2, hi)
    for i in range(4):                       # knuckle line
        img.rect(3 + i * 2, 4, 2, 2, c)
        img.set(3 + i * 2, 4, dk)
        img.set(4 + i * 2, 8, dk)
    img.rect(11, 7, 3, 5, hi)                # thumb
    img.rect(3, 12, 9, 1, dk)
    img.edge_darken(3, 4, 11, 9, 0.6)


def _beam(img, c, hi, dk):
    img.rect(1, 6, 14, 4, c)
    img.rect(1, 7, 14, 2, hi)
    img.rect(11, 5, 4, 6, c)
    img.disc(3, 8, 2.6, hi)
    img.glow(13, 8, 5, c, 150)


def _blast(img, c, hi, dk):
    img.disc(8, 8, 5.5, c)
    img.disc(8, 8, 3.2, hi)
    img.ring(8, 8, 7, 1, mix(c, (255, 255, 255, 255), 0.3))
    for a in (0, 90, 180, 270):
        import math
        r = math.radians(a)
        img.line(8 + int(math.cos(r) * 6), 8 + int(math.sin(r) * 6),
                 8 + int(math.cos(r) * 8), 8 + int(math.sin(r) * 8), hi)


def _web(img, c, hi, dk):
    import math
    for a in range(0, 360, 45):
        r = math.radians(a)
        img.line(8, 8, 8 + int(math.cos(r) * 7), 8 + int(math.sin(r) * 7), c)
    for rad in (3, 5, 7):
        img.ring(8, 8, rad, 1, hi if rad == 5 else c)


def _shield(img, c, hi, dk):
    for y in range(1, 15):
        t = y / 14.0
        half = int(6 * (1 - t * 0.85))
        img.rect(8 - half, y, half * 2 + 1, 1, c if y % 3 else hi)
    img.outline_sprite(rgba(dk, 200))
    img.disc(8, 6, 2.2, hi)


def _sword(img, c, hi, dk):
    img.line(3, 13, 11, 3, c)
    img.line(4, 13, 12, 3, hi)
    img.line(2, 12, 10, 2, c)
    img.rect(2, 11, 4, 2, dk)
    img.rect(1, 12, 3, 3, dk)
    img.set(11, 2, hi)
    img.set(12, 2, hi)


def _claw(img, c, hi, dk):
    for i in range(3):
        x = 3 + i * 4
        img.line(x, 13, x + 2, 2, c)
        img.line(x + 1, 13, x + 3, 2, hi)
    img.rect(2, 12, 12, 3, dk)


def _arrow(img, c, hi, dk):
    img.line(2, 13, 12, 3, c)
    img.tri((11, 1), (14, 2), (10, 5), hi)
    img.line(2, 13, 5, 13, dk)
    img.line(2, 13, 2, 10, dk)


def _batarang(img, c, hi, dk):
    img.tri((8, 3), (2, 10), (8, 8), c)
    img.tri((8, 3), (14, 10), (8, 8), c)
    img.tri((2, 10), (5, 13), (8, 9), hi)
    img.tri((14, 10), (11, 13), (8, 9), hi)
    img.outline_sprite(rgba(dk, 190))


def _ring(img, c, hi, dk):
    img.ring(8, 9, 6, 2, c)
    img.ring(8, 9, 6, 1, hi)
    img.disc(8, 4, 2.6, hi)
    img.disc(8, 4, 1.4, c)


def _wing(img, c, hi, dk):
    # a pair of swept feathered wings around a central body
    for side in (-1, 1):
        for row in range(5):
            span = 6 - row
            for i in range(span):
                x = 8 + side * (2 + i)
                y = 4 + row + (i * 3) // span
                img.set(x, y, c if (i + row) % 2 else hi)
        img.line(8 + side * 2, 4, 8 + side * 7, 7, hi)
    img.rect(7, 3, 2, 10, dk)
    img.rect(7, 3, 2, 3, hi)
    img.set(7, 13, dk)
    img.set(8, 13, dk)


def _speed(img, c, hi, dk):
    # forward chevrons plus speed lines: motion without needing a legible figure
    for k, ox in enumerate((2, 6, 10)):
        for i in range(5):
            img.set(ox + i // 2, 3 + i, c if k % 2 else hi)
            img.set(ox + i // 2, 12 - i, c if k % 2 else hi)
    for y in (1, 14):
        img.rect(1, y, 13, 1, dk)
    img.rect(0, 7, 5, 2, hi)


def _snowflake(img, c, hi, dk):
    import math
    for a in range(0, 360, 60):
        r = math.radians(a)
        x2, y2 = 8 + int(math.cos(r) * 7), 8 + int(math.sin(r) * 7)
        img.line(8, 8, x2, y2, c)
        mx, my = 8 + int(math.cos(r) * 4), 8 + int(math.sin(r) * 4)
        img.line(mx, my, mx + int(math.cos(r + 1) * 2), my + int(math.sin(r + 1) * 2), hi)
        img.line(mx, my, mx + int(math.cos(r - 1) * 2), my + int(math.sin(r - 1) * 2), hi)
    img.disc(8, 8, 1.6, hi)


def _fire(img, c, hi, dk):
    for y in range(4, 15):
        w = int((15 - y) * 0.9) + 2
        img.rect(8 - w // 2, y, w, 1, c)
    img.rect(6, 8, 4, 6, hi)
    img.rect(7, 11, 2, 3, mix(hi, (255, 255, 255, 255), 0.5))
    img.set(8, 2, c)
    img.set(8, 3, c)


def _magic(img, c, hi, dk):
    img.ring(8, 8, 6, 1, c)
    img.ring(8, 8, 4, 1, hi)
    import math
    for a in range(0, 360, 72):
        r = math.radians(a)
        img.set(8 + int(math.cos(r) * 6), 8 + int(math.sin(r) * 6), hi)
        img.line(8, 8, 8 + int(math.cos(r) * 3), 8 + int(math.sin(r) * 3), c)
    img.disc(8, 8, 1.6, mix(hi, (255, 255, 255, 255), 0.6))


def _portal(img, c, hi, dk):
    img.ring(8, 8, 7, 2, c)
    img.ring(8, 8, 5, 1, hi)
    img.disc(8, 8, 4, shade(c, 0.45))
    for i in range(6):
        img.set(4 + i, 8 + (i % 3) - 1, hi)


def _skull(img, c, hi, dk):
    img.rect(4, 3, 9, 8, c)
    img.rect(5, 11, 7, 3, c)
    img.rect(6, 6, 2, 3, dk)
    img.rect(9, 6, 2, 3, dk)
    img.rect(7, 11, 1, 2, dk)
    img.rect(9, 11, 1, 2, dk)
    img.rect(4, 3, 9, 2, hi)


def _heart(img, c, hi, dk):
    img.disc(5.5, 6, 3.2, c)
    img.disc(10.5, 6, 3.2, c)
    img.tri((2, 7), (14, 7), (8, 14), c)
    img.disc(5.5, 5, 1.4, hi)
    img.outline_sprite(rgba(dk, 190))


def _eye(img, c, hi, dk):
    for y in range(4, 12):
        h = 8 - abs(y - 8) * 2
        img.rect(2 + abs(y - 8), y, 12 - abs(y - 8) * 2, 1, hi)
    img.disc(8, 8, 3.0, c)
    img.disc(8, 8, 1.4, dk)
    img.set(7, 7, (255, 255, 255, 255))


def _orb(img, c, hi, dk):
    img.disc(8, 8, 6, c)
    img.disc(6.5, 6.5, 3, hi)
    img.ring(8, 8, 6, 1, shade(c, 0.6))
    img.glow(8, 8, 8, c, 90)


def _bomb(img, c, hi, dk):
    img.disc(8, 10, 5, c)
    img.disc(6, 8, 2, hi)
    img.rect(7, 3, 2, 3, dk)
    img.line(9, 3, 12, 1, (240, 180, 60, 255))
    img.set(13, 1, (255, 240, 120, 255))


def _hammer(img, c, hi, dk):
    img.rect(3, 2, 10, 6, c)
    img.rect(3, 2, 10, 2, hi)
    img.rect(7, 8, 2, 7, dk)
    img.rect(6, 13, 4, 2, shade(dk, 0.8))
    img.edge_darken(3, 2, 10, 6, 0.6)


def _axe(img, c, hi, dk):
    img.tri((3, 2), (11, 4), (3, 9), c)
    img.tri((3, 2), (9, 3), (3, 5), hi)
    img.rect(9, 2, 2, 12, dk)


def _trident(img, c, hi, dk):
    img.rect(7, 2, 2, 13, c)
    img.rect(3, 2, 2, 5, c)
    img.rect(11, 2, 2, 5, c)
    img.rect(3, 6, 10, 2, hi)
    img.tri((7, 0), (9, 0), (8, 2), hi)


def _gun(img, c, hi, dk):
    img.rect(2, 6, 11, 3, c)
    img.rect(2, 6, 11, 1, hi)
    img.rect(3, 9, 3, 5, dk)
    img.rect(12, 7, 3, 1, hi)


def _dagger(img, c, hi, dk):
    img.line(5, 14, 10, 3, c)
    img.line(6, 14, 11, 3, hi)
    img.rect(4, 11, 6, 2, dk)


def _swirl(img, c, hi, dk):
    import math
    for i in range(46):
        t = i / 46.0
        a = t * math.pi * 3.6
        r = 1.2 + t * 6.2
        img.set(int(8 + math.cos(a) * r), int(8 + math.sin(a) * r), c if i % 2 else hi)


def _hand(img, c, hi, dk):
    img.rect(4, 7, 8, 7, c)
    for i in range(4):
        img.rect(4 + i * 2, 3 + (i % 2), 2, 5, hi if i % 2 else c)
    img.rect(2, 8, 2, 4, hi)
    img.edge_darken(4, 3, 8, 11, 0.7)


def _crown(img, c, hi, dk):
    img.rect(3, 8, 11, 5, c)
    img.tri((3, 8), (5, 2), (7, 8), hi)
    img.tri((7, 8), (8, 1), (10, 8), hi)
    img.tri((10, 8), (13, 2), (14, 8), hi)
    img.rect(3, 11, 11, 1, dk)


def _drone(img, c, hi, dk):
    img.rect(6, 6, 5, 5, c)
    img.disc(8, 8, 1.4, hi)
    for (x, y) in ((2, 2), (12, 2), (2, 12), (12, 12)):
        img.disc(x + 1, y + 1, 2.2, hi)
        img.line(x + 1, y + 1, 8, 8, c)


def _spider(img, c, hi, dk):
    img.disc(8, 9, 3.2, c)
    img.disc(8, 5, 2.0, c)
    import math
    for i in range(4):
        a = math.radians(200 + i * 32)
        img.line(6, 8, 6 + int(math.cos(a) * 6), 8 + int(math.sin(a) * 6), hi)
        a = math.radians(340 - i * 32)
        img.line(10, 8, 10 + int(math.cos(a) * 6), 8 + int(math.sin(a) * 6), hi)


def _bat(img, c, hi, dk):
    img.tri((8, 4), (1, 6), (5, 11), c)
    img.tri((8, 4), (15, 6), (11, 11), c)
    img.rect(7, 3, 3, 8, c)
    img.tri((1, 6), (4, 12), (6, 9), hi)
    img.tri((15, 6), (12, 12), (10, 9), hi)


def _atom(img, c, hi, dk):
    img.ring(8, 8, 6, 1, c)
    for y in range(2, 15):
        x = 8 + int((y - 8) * 0.25)
        img.set(x - 3, y, hi)
        img.set(x + 3, y, hi)
    img.disc(8, 8, 2, hi)


def _chain(img, c, hi, dk):
    for i in range(4):
        img.ring(4 + i * 3, 4 + i * 2, 2, 1, c if i % 2 else hi)


def _net(img, c, hi, dk):
    for i in range(1, 16, 3):
        img.line(i, 1, i, 14, c)
        img.line(1, i, 14, i, c)
    img.outline(1, 1, 14, 14, hi)


def _smoke(img, c, hi, dk):
    r = Rng("smoke")
    for _ in range(70):
        x, y = r.randint(2, 13), r.randint(3, 14)
        img.blend(x, y, rgba(c if r.chance(0.6) else hi, 200))
    img.disc(8, 9, 3.4, rgba(c, 120))


def _gas(img, c, hi, dk):
    r = Rng("gas")
    for _ in range(40):
        img.disc(r.randint(3, 12), r.randint(3, 12), r.rand() * 2 + 1.0, rgba(c, 150),
                 blend=True)
    img.disc(8, 8, 3, rgba(hi, 170), blend=True)


def _mallet(img, c, hi, dk):
    img.rect(2, 2, 12, 5, c)
    img.rect(2, 2, 12, 2, hi)
    img.rect(7, 7, 2, 8, dk)


def _moon(img, c, hi, dk):
    img.disc(8, 8, 7, c)
    img.disc(11, 6, 6, (0, 0, 0, 0))
    img.disc(7.5, 8, 6.0, hi)
    img.disc(10.5, 6, 5.6, (0, 0, 0, 0))


def _paw(img, c, hi, dk):
    img.disc(8, 10, 3.6, c)
    for x in (4, 7, 10, 13):
        img.disc(x, 5, 1.8, hi)


def _tornado(img, c, hi, dk):
    for i, y in enumerate(range(2, 15, 2)):
        w = 13 - i * 2
        img.rect(8 - w // 2 + (i % 2), y, w, 1, c if i % 2 else hi)


def _missile(img, c, hi, dk):
    img.rect(6, 4, 4, 8, c)
    img.rect(6, 4, 2, 8, hi)
    img.tri((5, 5), (10, 5), (8, 0), c)
    img.tri((6, 4), (8, 4), (7, 1), hi)
    img.tri((6, 9), (3, 14), (6, 13), dk)
    img.tri((10, 9), (13, 14), (10, 13), dk)
    img.rect(6, 12, 4, 2, (255, 170, 50, 255))
    img.rect(7, 14, 2, 2, (255, 230, 130, 255))


def _cage(img, c, hi, dk):
    img.outline(2, 2, 12, 12, c)
    for x in range(4, 13, 3):
        img.line(x, 2, x, 13, hi)
    for y in range(5, 13, 3):
        img.line(2, y, 13, y, hi)


def _wall(img, c, hi, dk):
    for j, y in enumerate(range(3, 14, 3)):
        off = 0 if j % 2 else 2
        for x in range(1 - off, 15, 5):
            img.rect(x, y, 4, 2, c if (x + j) % 2 else hi)


def _clone(img, c, hi, dk):
    for i, ox in enumerate((1, 5, 9)):
        col = c if i == 1 else rgba(hi, 150)
        img.rect(ox + 1, 5, 4, 8, col)
        img.disc(ox + 3, 4, 2, col)


def _boots(img, c, hi, dk):
    # two boots side by side reads far better at 16px than one big L
    for ox in (1, 9):
        img.rect(ox, 3, 5, 7, c)
        img.rect(ox, 3, 5, 2, hi)
        img.rect(ox, 10, 6, 3, c)
        img.rect(ox, 12, 6, 2, dk)
        img.rect(ox + 1, 5, 3, 1, dk)
        img.rect(ox + 1, 7, 3, 1, dk)


def _grapple(img, c, hi, dk):
    # launcher bottom-left, taut line, hook biting the top-right corner
    img.rect(1, 10, 6, 4, c)
    img.rect(1, 10, 6, 1, hi)
    img.rect(2, 13, 3, 2, dk)
    img.rect(7, 11, 2, 2, hi)
    img.line(9, 11, 12, 4, hi)
    img.line(10, 11, 13, 4, c)
    img.tri((12, 1), (15, 5), (10, 5), c)
    img.line(12, 2, 14, 5, hi)


def _nova(img, c, hi, dk):
    import math
    img.disc(8, 8, 4.4, c)
    img.disc(8, 8, 2.4, mix(hi, (255, 255, 255, 255), 0.5))
    for a in range(0, 360, 30):
        r = math.radians(a)
        img.line(8 + int(math.cos(r) * 5), 8 + int(math.sin(r) * 5),
                 8 + int(math.cos(r) * 7.6), 8 + int(math.sin(r) * 7.6), hi)


def _omega(img, c, hi, dk):
    img.ring(8, 7, 5.4, 2, c)
    img.rect(5, 10, 2, 4, c)
    img.rect(9, 10, 2, 4, c)
    img.rect(3, 12, 4, 2, hi)
    img.rect(9, 12, 4, 2, hi)
    img.disc(8, 7, 2.6, (0, 0, 0, 0))


def _hex(img, c, hi, dk):
    import math
    pts = [(8 + math.cos(math.radians(a)) * 6.6, 8 + math.sin(math.radians(a)) * 6.6)
           for a in range(0, 360, 60)]
    for i in range(6):
        img.line(int(pts[i][0]), int(pts[i][1]),
                 int(pts[(i + 1) % 6][0]), int(pts[(i + 1) % 6][1]), c)
        img.line(int(pts[i][0]), int(pts[i][1]), 8, 8, hi)


def _sting(img, c, hi, dk):
    img.tri((8, 0), (11, 9), (5, 9), c)
    img.tri((8, 2), (10, 8), (6, 8), hi)
    img.rect(7, 9, 2, 5, dk)


def _tendril(img, c, hi, dk):
    import math
    for k in range(3):
        for i in range(14):
            x = 2 + i
            y = int(8 + math.sin(i * 0.6 + k * 2.0) * (3 + k))
            img.set(x, y, c if k % 2 else hi)


def _token(img, c, hi, dk):
    img.disc(8, 8, 6.4, c)
    img.ring(8, 8, 6.4, 1, shade(c, 0.55))
    img.ring(8, 8, 4.2, 1, hi)
    _star_at(img, hi, mix(hi, (255, 255, 255, 255), 0.4), 8, 8, 3)


def _fragment(img, c, hi, dk):
    img.tri((3, 13), (7, 2), (12, 9), c)
    img.tri((5, 12), (7, 5), (10, 9), hi)
    img.outline_sprite(rgba(dk, 200))


def _core(img, c, hi, dk):
    img.ring(8, 8, 6.6, 1, shade(c, 0.6))
    img.disc(8, 8, 5, c)
    img.ring(8, 8, 3.4, 1, hi)
    img.disc(8, 8, 1.8, mix(hi, (255, 255, 255, 255), 0.6))
    img.glow(8, 8, 8, c, 110)


def _ingot(img, c, hi, dk):
    img.tri((2, 12), (4, 5), (13, 5), c)
    img.rect(3, 5, 10, 8, c)
    img.tri((13, 5), (14, 12), (12, 12), shade(c, 0.7))
    img.rect(4, 6, 8, 2, hi)
    img.rect(2, 12, 12, 1, dk)


def _crystal(img, c, hi, dk):
    img.tri((8, 1), (13, 8), (8, 15), c)
    img.tri((8, 1), (3, 8), (8, 15), hi)
    img.line(8, 1, 8, 15, mix(hi, (255, 255, 255, 255), 0.5))
    img.glow(8, 8, 8, c, 80)


def _gem(img, c, hi, dk):
    img.tri((8, 1), (14, 7), (8, 15), c)
    img.tri((8, 1), (2, 7), (8, 15), hi)
    img.tri((2, 7), (14, 7), (8, 1), mix(c, (255, 255, 255, 255), 0.35))
    img.glow(8, 8, 9, c, 120)


def _vial(img, c, hi, dk):
    img.rect(6, 1, 4, 3, (200, 210, 220, 255))
    img.rect(4, 4, 8, 11, (170, 185, 200, 140))
    img.rect(5, 8, 6, 6, c)
    img.rect(5, 8, 6, 1, hi)


def _plate(img, c, hi, dk):
    img.rect(2, 4, 12, 8, c)
    img.rect(2, 4, 12, 2, hi)
    img.rect(2, 11, 12, 1, dk)
    for x in (4, 11):
        img.set(x, 6, dk)
        img.set(x, 10, dk)


def _ore_chunk(img, c, hi, dk):
    r = Rng("ore")
    img.disc(8, 9, 5.4, shade(c, 0.55))
    for _ in range(14):
        img.disc(r.randint(4, 12), r.randint(5, 13), r.rand() * 1.4 + 0.8, c)
    img.disc(6, 7, 1.4, hi)


def _raw(img, c, hi, dk):
    r = Rng("raw")
    img.disc(8, 9, 5.0, mix(c, (110, 100, 95, 255), 0.4))
    for _ in range(10):
        img.disc(r.randint(4, 12), r.randint(5, 12), r.rand() * 1.2 + 0.7, c)


def _beacon(img, c, hi, dk):
    img.rect(3, 9, 10, 5, shade(c, 0.5))
    img.disc(8, 8, 3.4, c)
    img.rect(7, 0, 2, 8, rgba(hi, 190))
    img.glow(8, 6, 7, c, 130)


def _key(img, c, hi, dk):
    img.ring(5, 5, 3.2, 1, c)
    img.rect(5, 7, 2, 8, c)
    img.rect(7, 12, 3, 2, hi)
    img.rect(7, 9, 2, 2, hi)


def _flame(img, c, hi, dk):
    _fire(img, c, hi, dk)
    img.glow(8, 10, 7, c, 120)


def _box(img, c, hi, dk):
    img.rect(3, 4, 10, 9, c)
    img.rect(3, 4, 10, 2, hi)
    img.outline(3, 4, 10, 9, dk)
    img.rect(6, 7, 4, 3, hi)


def _cocoon(img, c, hi, dk):
    img.disc(8, 8, 6, c)
    for i in range(5):
        img.line(2, 4 + i * 2, 13, 3 + i * 2, hi)
    img.outline_sprite(rgba(dk, 190))


def _node(img, c, hi, dk):
    img.disc(8, 8, 3, c)
    import math
    for a in range(0, 360, 60):
        r = math.radians(a)
        x, y = 8 + int(math.cos(r) * 6), 8 + int(math.sin(r) * 6)
        img.line(8, 8, x, y, hi)
        img.disc(x, y, 1.4, c)


def _helm(img, c, hi, dk):
    img.rect(3, 4, 10, 8, c)
    img.rect(3, 4, 10, 2, hi)
    img.rect(5, 8, 2, 3, dk)
    img.rect(9, 8, 2, 3, dk)
    img.tri((8, 0), (10, 4), (6, 4), hi)


def _device(img, c, hi, dk):
    img.rect(3, 5, 10, 7, c)
    img.rect(4, 6, 8, 3, hi)
    img.rect(4, 10, 2, 1, dk)
    img.rect(7, 10, 2, 1, dk)
    img.rect(10, 10, 2, 1, dk)


def _baton(img, c, hi, dk):
    img.line(3, 13, 12, 4, c)
    img.line(4, 13, 13, 4, hi)
    img.rect(2, 12, 3, 3, dk)


def _staff(img, c, hi, dk):
    img.rect(7, 4, 2, 11, c)
    img.ring(8, 3, 3, 1, hi)
    img.disc(8, 3, 1.6, mix(hi, (255, 255, 255, 255), 0.5))


def _spear(img, c, hi, dk):
    img.rect(7, 5, 2, 10, dk)
    img.tri((8, 0), (11, 6), (5, 6), c)
    img.tri((8, 1), (10, 5), (6, 5), hi)


def _mace(img, c, hi, dk):
    img.disc(8, 5, 4, c)
    import math
    for a in range(0, 360, 45):
        r = math.radians(a)
        img.set(8 + int(math.cos(r) * 5), 5 + int(math.sin(r) * 5), hi)
    img.rect(7, 9, 2, 6, dk)


def _bow(img, c, hi, dk):
    for y in range(2, 14):
        d = abs(y - 8)
        img.set(4 + (6 - d) // 2, y, c)
    img.line(4, 2, 4, 13, hi)
    img.line(10, 8, 14, 8, dk)


def _lasso(img, c, hi, dk):
    img.ring(8, 9, 5, 1, c)
    img.ring(8, 9, 3, 1, hi)
    img.line(11, 5, 14, 1, c)


def _gauntlet(img, c, hi, dk):
    img.rect(4, 5, 8, 9, c)
    img.rect(4, 5, 8, 2, hi)
    img.disc(8, 9, 2.2, mix(hi, (255, 255, 255, 255), 0.6))
    img.rect(3, 11, 10, 2, dk)


def _cloak(img, c, hi, dk):
    img.tri((8, 1), (2, 14), (14, 14), c)
    img.tri((8, 3), (5, 13), (8, 13), hi)
    img.rect(6, 1, 5, 2, dk)


def _crowbar(img, c, hi, dk):
    img.line(3, 13, 11, 4, c)
    img.line(4, 13, 12, 4, hi)
    img.tri((11, 2), (14, 5), (10, 6), c)


def _disc(img, c, hi, dk):
    img.disc(8, 8, 6.4, c)
    img.ring(8, 8, 6.4, 1, dk)
    img.ring(8, 8, 4, 1, hi)
    img.disc(8, 8, 2, hi)


def _rock(img, c, hi, dk):
    r = Rng("rock")
    img.disc(8, 9, 5.6, c)
    for _ in range(12):
        img.disc(r.randint(4, 12), r.randint(5, 13), r.rand() * 1.6 + 0.8,
                 hi if r.chance(0.4) else shade(c, 0.8))


def _bullet(img, c, hi, dk):
    img.rect(6, 6, 4, 8, c)
    img.tri((6, 6), (10, 6), (8, 2), hi)
    img.rect(6, 12, 4, 2, dk)


def _spike(img, c, hi, dk):
    img.tri((8, 0), (11, 15), (5, 15), c)
    img.tri((8, 2), (9, 14), (7, 14), hi)


def _ant(img, c, hi, dk):
    img.disc(4, 8, 2.2, c)
    img.disc(8, 8, 2.6, c)
    img.disc(12, 8, 3.0, c)
    for x in (6, 8, 10):
        img.line(x, 8, x - 2, 13, hi)
        img.line(x, 8, x + 2, 13, hi)
    img.line(4, 7, 1, 4, hi)
    img.line(4, 7, 3, 3, hi)


def _wasp(img, c, hi, dk):
    img.disc(8, 10, 3.4, c)
    img.rect(6, 8, 5, 1, dk)
    img.rect(6, 11, 5, 1, dk)
    img.disc(8, 5, 2.2, dk)
    img.tri((8, 6), (2, 2), (6, 8), rgba(hi, 160))
    img.tri((8, 6), (14, 2), (10, 8), rgba(hi, 160))


def _panther(img, c, hi, dk):
    img.disc(8, 9, 5.2, c)
    img.tri((3, 6), (5, 1), (7, 6), c)
    img.tri((13, 6), (11, 1), (9, 6), c)
    img.rect(6, 8, 2, 2, hi)
    img.rect(9, 8, 2, 2, hi)
    img.rect(7, 12, 3, 1, dk)


def _horns(img, c, hi, dk):
    img.tri((3, 14), (1, 3), (6, 12), c)
    img.tri((13, 14), (15, 3), (10, 12), c)
    img.tri((3, 13), (2, 6), (5, 12), hi)
    img.tri((13, 13), (14, 6), (11, 12), hi)


def _crescent(img, c, hi, dk):
    _moon(img, c, hi, dk)


def _magnet(img, c, hi, dk):
    img.ring(8, 8, 6, 3, c)
    img.rect(2, 9, 4, 5, (0, 0, 0, 0))
    img.rect(10, 9, 4, 5, (0, 0, 0, 0))
    img.rect(2, 10, 4, 4, hi)
    img.rect(10, 10, 4, 4, dk)


def _dd(img, c, hi, dk):
    img.rect(3, 3, 5, 10, c)
    img.rect(8, 3, 5, 10, c)
    img.rect(4, 4, 3, 8, hi)
    img.rect(9, 4, 3, 8, hi)
    img.rect(7, 3, 2, 10, dk)


def _venom(img, c, hi, dk):
    img.disc(8, 8, 6.4, c)
    img.tri((3, 6), (7, 5), (5, 9), hi)
    img.tri((13, 6), (9, 5), (11, 9), hi)
    for i in range(6):
        img.set(4 + i, 11 + (i % 2), hi)
        img.set(4 + i, 12, hi)


def _carnage(img, c, hi, dk):
    _venom(img, c, hi, dk)
    for i in range(4):
        img.line(2 + i * 3, 2, 4 + i * 3, 14, rgba(hi, 170))


def _joker(img, c, hi, dk):
    img.disc(8, 8, 6.2, hi)
    img.rect(5, 6, 2, 2, dk)
    img.rect(9, 6, 2, 2, dk)
    for i in range(7):
        img.set(4 + i, 11 + (1 if i in (0, 6) else 0), c)
    img.rect(5, 12, 6, 1, c)


def _harley(img, c, hi, dk):
    img.disc(8, 8, 6.2, c)
    # harlequin diamonds: recolour every other pixel of the disc
    for y in range(2, 15):
        for x in range(2, 15):
            if img.get(x, y)[3] and (x + y) % 2 == 0:
                img.set(x, y, hi)
    img.rect(5, 6, 2, 2, dk)
    img.rect(9, 6, 2, 2, dk)


def _superman_s(img, c, hi, dk):
    img.tri((8, 1), (14, 6), (2, 12), c)
    img.tri((8, 15), (2, 10), (14, 4), c)
    img.tri((8, 3), (12, 6), (4, 11), hi)
    img.outline_sprite(rgba(dk, 200))


def _ww(img, c, hi, dk):
    img.rect(7, 2, 2, 12, c)
    img.line(7, 2, 2, 6, c)
    img.line(9, 2, 14, 6, c)
    img.line(2, 6, 5, 14, c)
    img.line(14, 6, 11, 14, c)
    img.rect(4, 7, 8, 2, hi)


def _cyborg(img, c, hi, dk):
    img.disc(8, 8, 6.2, c)
    img.rect(8, 2, 6, 12, dk)
    img.disc(10, 7, 1.6, hi)
    img.rect(4, 7, 3, 2, hi)


def _mm(img, c, hi, dk):
    img.rect(3, 3, 3, 11, c)
    img.rect(10, 3, 3, 11, c)
    img.line(5, 4, 8, 9, c)
    img.line(11, 4, 8, 9, c)
    img.rect(6, 9, 4, 2, hi)


def _shazam_bolt(img, c, hi, dk):
    _bolt_at(img, c, hi)


def _reverse_bolt(img, c, hi, dk):
    _bolt_at(img, c, hi)
    img.ring(8, 8, 7, 1, dk)


def _nightwing(img, c, hi, dk):
    img.tri((8, 5), (1, 8), (8, 10), c)
    img.tri((8, 5), (15, 8), (8, 10), c)
    img.rect(7, 4, 3, 8, hi)


def _hood(img, c, hi, dk):
    img.disc(8, 8, 6, c)
    img.rect(2, 7, 13, 4, dk)
    img.rect(4, 8, 3, 2, hi)
    img.rect(9, 8, 3, 2, hi)


def _raven(img, c, hi, dk):
    img.tri((8, 2), (2, 13), (14, 13), c)
    img.disc(8, 5, 2.4, dk)
    img.rect(6, 4, 2, 1, hi)
    img.rect(9, 4, 2, 1, hi)


def _starbolt(img, c, hi, dk):
    _star_at(img, c, hi, 8, 8, 6)
    img.glow(8, 8, 8, c, 120)


def _deathstroke(img, c, hi, dk):
    img.disc(8, 8, 6.2, c)
    # the split mask: right half goes dark, one eye slit on the left
    for y in range(2, 15):
        for x in range(8, 15):
            if img.get(x, y)[3]:
                img.set(x, y, dk)
    img.rect(4, 7, 3, 2, hi)


def _lantern(img, c, hi, dk):
    img.ring(8, 8, 6.2, 1, c)
    img.rect(2, 6, 12, 4, c)
    img.rect(4, 7, 8, 2, hi)
    img.disc(8, 8, 1.8, mix(hi, (255, 255, 255, 255), 0.5))


def _arc(img, c, hi, dk):
    img.ring(8, 8, 6.4, 1, dk)
    img.ring(8, 8, 5, 2, c)
    img.disc(8, 8, 3, hi)
    img.disc(8, 8, 1.6, (255, 255, 255, 255))
    img.glow(8, 8, 9, c, 150)


def _katana(img, c, hi, dk):
    img.line(2, 14, 12, 3, c)
    img.line(3, 14, 13, 3, hi)
    img.rect(1, 12, 4, 3, dk)


def _flame_skull(img, c, hi, dk):
    _fire(img, c, hi, dk)
    img.rect(5, 5, 7, 5, dk)
    img.rect(6, 6, 2, 2, hi)
    img.rect(9, 6, 2, 2, hi)


def _wave(img, c, hi, dk):
    import math
    for k in range(3):
        for x in range(1, 15):
            y = int(8 + math.sin((x + k * 3) * 0.55) * (2 + k))
            img.set(x, y, c if k % 2 else hi)


def _punch(img, c, hi, dk):
    _fist(img, c, hi, dk)


GLYPHS = {
    "bolt": _bolt, "lightning": _bolt, "star": _star, "fist": _fist, "punch": _punch,
    "beam": _beam, "blast": _blast, "web": _web, "webball": _web, "shield": _shield,
    "sword": _sword, "claw": _claw, "arrow": _arrow, "batarang": _batarang,
    "ring": _ring, "wing": _wing, "speed": _speed, "snowflake": _snowflake,
    "fire": _fire, "magic": _magic, "portal": _portal, "skull": _skull, "heart": _heart,
    "eye": _eye, "orb": _orb, "bomb": _bomb, "hammer": _hammer, "axe": _axe,
    "trident": _trident, "gun": _gun, "dagger": _dagger, "swirl": _swirl, "hand": _hand,
    "crown": _crown, "drone": _drone, "spider": _spider, "spider_alt": _spider,
    "bat": _bat, "atom": _atom, "chain": _chain, "net": _net, "smoke": _smoke,
    "gas": _gas, "mallet": _mallet, "moon": _moon, "paw": _paw, "tornado": _tornado,
    "missile": _missile, "cage": _cage, "wall": _wall, "clone": _clone, "boots": _boots,
    "grapple": _grapple, "nova": _nova, "omega": _omega, "hex": _hex, "sting": _sting,
    "tendril": _tendril, "token": _token, "fragment": _fragment, "core": _core,
    "ingot": _ingot, "crystal": _crystal, "gem": _gem, "vial": _vial, "plate": _plate,
    "ore_chunk": _ore_chunk, "raw": _raw, "beacon": _beacon, "key": _key,
    "flame": _flame, "box": _box, "cocoon": _cocoon, "node": _node, "helm": _helm,
    "device": _device, "baton": _baton, "staff": _staff, "spear": _spear, "mace": _mace,
    "bow": _bow, "lasso": _lasso, "gauntlet": _gauntlet, "cloak": _cloak,
    "crowbar": _crowbar, "disc": _disc, "rock": _rock, "bullet": _bullet,
    "spike": _spike, "ant": _ant, "wasp": _wasp, "panther": _panther, "horns": _horns,
    "crescent": _crescent, "magnet": _magnet, "dd": _dd, "venom": _venom,
    "carnage": _carnage, "joker": _joker, "harley": _harley, "superman_s": _superman_s,
    "ww": _ww, "cyborg": _cyborg, "mm": _mm, "shazam_bolt": _shazam_bolt,
    "reverse_bolt": _reverse_bolt, "nightwing": _nightwing, "hood": _hood,
    "raven": _raven, "starbolt": _starbolt, "deathstroke": _deathstroke,
    "lantern": _lantern, "arc": _arc, "katana": _katana, "flame_skull": _flame_skull,
    "wave": _wave,
}


# ---------------------------------------------------------------------------
# icons
# ---------------------------------------------------------------------------


def _backing(img, tint, style="round"):
    """Dark plate behind a glyph so it reads against any hotbar background."""
    base = shade(tint, 0.22)
    edge = shade(tint, 0.5)
    for y in range(16):
        for x in range(16):
            d = max(abs(x - 7.5), abs(y - 7.5))
            if d <= 7.5:
                corner = (x in (0, 15)) and (y in (0, 15))
                if corner:
                    continue
                img.set(x, y, rgba(base, 235))
    img.outline(0, 0, 16, 16, rgba(edge, 200))
    for x in range(1, 15):
        img.set(x, 0, rgba(edge, 220))
        img.set(x, 15, rgba(shade(tint, 0.35), 220))


def skill_icon(glyph, tint, slot, seed):
    """16x16 hotbar icon for a hero power."""
    img = Img(16, 16)
    _backing(img, tint)
    inner = Img(16, 16)
    c = rgba(tint)
    hi = mix(c, (255, 255, 255, 255), 0.45)
    dk = shade(c, 0.4)
    GLYPHS.get(glyph, _blast)(inner, c, hi, dk)
    inner.outline_sprite(rgba((0, 0, 0), 150))
    img.blit(inner, 0, 0)
    # slot pip, so mobile players can tell the six powers apart at a glance
    label = "U" if slot == 5 else str(slot)
    img.rect(11, 10, 5, 7, rgba((0, 0, 0), 170))
    draw_digit(img, label, 12, 11, (250, 250, 255, 255))
    img.noise(1, 1, 14, 9, Rng(seed), 0.05)
    return img


def item_icon(glyph, colors, glint=False, seed="icon"):
    """Generic 16x16 item icon (materials, weapons, gadgets)."""
    img = Img(16, 16)
    c = rgba(colors[0])
    hi = mix(c, (255, 255, 255, 255), 0.4) if len(colors) < 3 else rgba(colors[2])
    dk = shade(c, 0.4) if len(colors) < 2 else rgba(colors[1])
    GLYPHS.get(glyph, _orb)(img, c, hi, dk)
    img.outline_sprite(rgba((0, 0, 0), 170))
    img.noise(0, 0, 16, 16, Rng(seed), 0.06)
    if glint:
        img.glow(8, 8, 9, hi, 60)
    return img


# ---------------------------------------------------------------------------
# armour
# ---------------------------------------------------------------------------
# UV regions of the vanilla armour model on a 64x32 sheet.
HEAD_UV = (0, 0, 32, 16)
BODY_UV = (16, 16, 24, 16)
ARM_UV = (40, 16, 16, 16)
LEG_UV = (0, 16, 16, 16)


def _panel(img, x, y, w, h, base, rng, streak=None):
    img.rect(x, y, w, h, base)
    img.vshade(x, y, w, h, 1.12, 0.82)
    img.noise(x, y, w, h, rng, 0.07)
    if streak:
        for i in range(y, y + h, 4):
            img.rect(x, i, w, 1, shade(streak, 1.0))


def armor_layer(hero, layer):
    """Vanilla-format armour texture (64x32) tinted and detailed per hero."""
    prim, sec, acc = [rgba(c) for c in hero["colors"]]
    rng = Rng(hero["id"] + str(layer))
    img = Img(64, 32)

    if layer == 1:
        # head: full 32x16 block of the sheet
        _panel(img, 0, 0, 32, 16, prim, rng)
        # face plate (front of head = 8,8)
        img.rect(8, 8, 8, 8, mix(prim, sec, 0.35))
        img.rect(8, 10, 8, 3, shade(acc, 1.0))          # visor band
        img.rect(9, 11, 2, 1, mix(acc, (255, 255, 255, 255), 0.6))
        img.rect(13, 11, 2, 1, mix(acc, (255, 255, 255, 255), 0.6))
        img.rect(8, 8, 8, 2, shade(prim, 1.15))         # brow
        img.edge_darken(0, 0, 32, 16, 0.72)

        # torso
        _panel(img, 16, 16, 24, 16, prim, rng)
        img.rect(20, 20, 8, 12, mix(prim, sec, 0.18))   # chest front
        emblem(img, hero, 20, 21)
        img.rect(20, 29, 8, 2, sec)                     # belt
        img.rect(23, 29, 2, 2, acc)                     # buckle
        img.edge_darken(16, 16, 24, 16, 0.72)

        # arms
        _panel(img, 40, 16, 16, 16, sec, rng)
        img.rect(44, 20, 4, 12, mix(sec, prim, 0.35))
        img.rect(44, 27, 4, 2, acc)                     # gauntlet cuff
        img.edge_darken(40, 16, 16, 16, 0.72)

        # boots share the leg UV on layer 1
        _panel(img, 0, 16, 16, 16, sec, rng)
        img.rect(4, 26, 4, 6, shade(sec, 0.7))
        img.rect(4, 30, 4, 2, acc)
        img.edge_darken(0, 16, 16, 16, 0.72)
    else:
        # layer 2 carries the leggings (and a slim torso band)
        _panel(img, 0, 16, 16, 16, mix(prim, sec, 0.5), rng)
        img.rect(4, 20, 4, 12, sec)
        img.rect(4, 22, 4, 1, acc)
        img.rect(4, 26, 4, 1, acc)
        img.edge_darken(0, 16, 16, 16, 0.72)

        _panel(img, 16, 16, 24, 16, mix(prim, sec, 0.45), rng)
        img.rect(20, 20, 8, 6, sec)
        img.rect(20, 24, 8, 1, acc)
        img.edge_darken(16, 16, 24, 16, 0.72)
    return img


def emblem(img, hero, x, y):
    """Stamp the hero emblem into an 8x8 area."""
    tile = Img(16, 16)
    prim, sec, acc = [rgba(c) for c in hero["colors"]]
    c = acc
    hi = mix(acc, (255, 255, 255, 255), 0.4)
    dk = shade(sec, 0.6)
    GLYPHS.get(hero["emblem"], _star)(tile, c, hi, dk)
    # downsample 16x16 -> 8x8 keeping the strongest pixel of each 2x2 cell
    for j in range(8):
        for i in range(8):
            best = None
            for dy in (0, 1):
                for dx in (0, 1):
                    p = tile.get(i * 2 + dx, j * 2 + dy)
                    if p[3] and (best is None or p[3] > best[3]):
                        best = p
            if best:
                img.set(x + i, y + j, best)


def armor_item_icon(hero, piece):
    """16x16 inventory icon for a suit piece."""
    img = Img(16, 16)
    prim, sec, acc = [rgba(c) for c in hero["colors"]]
    hi = mix(prim, (255, 255, 255, 255), 0.35)
    if piece == "helmet":
        img.rect(3, 4, 10, 8, prim)
        img.rect(3, 4, 10, 2, hi)
        img.rect(4, 8, 8, 3, acc)
        img.rect(5, 9, 2, 1, mix(acc, (255, 255, 255, 255), 0.7))
        img.rect(9, 9, 2, 1, mix(acc, (255, 255, 255, 255), 0.7))
        img.rect(3, 11, 10, 1, shade(prim, 0.6))
    elif piece == "chestplate":
        img.rect(3, 3, 10, 10, prim)
        img.rect(1, 4, 3, 6, sec)
        img.rect(12, 4, 3, 6, sec)
        img.rect(3, 3, 10, 2, hi)
        img.rect(3, 11, 10, 2, sec)
        emb = Img(16, 16)
        GLYPHS.get(hero["emblem"], _star)(emb, acc,
                                          mix(acc, (255, 255, 255, 255), 0.45),
                                          shade(sec, 0.5))
        for j in range(6):
            for i in range(6):
                best = None
                for dy in range(2):
                    for dx in range(2):
                        p = emb.get(2 + i * 2 + dx, 2 + j * 2 + dy)
                        if p[3] and (best is None or p[3] > best[3]):
                            best = p
                if best:
                    img.set(5 + i, 4 + j, best)
    elif piece == "leggings":
        img.rect(3, 2, 10, 5, prim)
        img.rect(3, 7, 4, 8, sec)
        img.rect(9, 7, 4, 8, sec)
        img.rect(3, 2, 10, 1, hi)
        img.rect(3, 6, 10, 1, acc)
    else:  # boots
        img.rect(3, 4, 4, 7, sec)
        img.rect(9, 4, 4, 7, sec)
        img.rect(2, 11, 6, 3, prim)
        img.rect(8, 11, 6, 3, prim)
        img.rect(2, 13, 12, 1, shade(prim, 0.55))
        img.rect(3, 4, 4, 1, hi)
        img.rect(9, 4, 4, 1, hi)
    img.outline_sprite(rgba((0, 0, 0), 170))
    img.noise(0, 0, 16, 16, Rng(hero["id"] + piece), 0.06)
    return img


# ---------------------------------------------------------------------------
# mob skins
# ---------------------------------------------------------------------------
# 64x64 humanoid UV layout (standard player model).
def humanoid_skin(colors, style, seed):
    prim, sec, acc = [rgba(c) for c in colors]
    rng = Rng(seed)
    img = Img(64, 64)

    def box(x, y, w, d, h, base, top=None):
        """Paint the 6 faces of a box laid out in the classic cross pattern."""
        img.rect(x + d, y, w, d, top or shade(base, 1.15))          # top
        img.rect(x + d + w, y, w, d, shade(base, 0.75))             # bottom
        img.rect(x, y + d, d, h, shade(base, 0.85))                 # right
        img.rect(x + d, y + d, w, h, base)                          # front
        img.rect(x + d + w, y + d, d, h, shade(base, 0.9))          # left
        img.rect(x + d + w + d, y + d, w, h, shade(base, 0.8))      # back

    # head 8x8x8 at (0,0)
    box(0, 0, 8, 8, 8, prim)
    # face
    img.rect(8, 8, 8, 8, mix(prim, sec, 0.25))
    eye = acc if style.get("glow_eyes") else (24, 24, 30, 255)
    if style.get("visor"):
        img.rect(8, 11, 8, 2, acc)
        img.rect(9, 11, 1, 1, mix(acc, (255, 255, 255, 255), 0.7))
    else:
        img.rect(10, 11, 2, 2, eye)
        img.rect(13, 11, 2, 2, eye)
        img.rect(11, 14, 3, 1, shade(prim, 0.55))
    if style.get("mask"):
        img.rect(8, 8, 8, 3, shade(prim, 0.85))
    if style.get("hood"):
        img.rect(8, 8, 8, 2, shade(sec, 0.8))
        img.rect(8, 8, 1, 8, shade(sec, 0.8))
        img.rect(15, 8, 1, 8, shade(sec, 0.8))

    # body 8x12x4 at (16,16)
    box(16, 16, 8, 4, 12, sec)
    img.rect(20, 20, 8, 12, sec)
    if style.get("emblem_glyph"):
        tile = Img(16, 16)
        GLYPHS.get(style["emblem_glyph"], _star)(
            tile, acc, mix(acc, (255, 255, 255, 255), 0.4), shade(sec, 0.5))
        for j in range(8):
            for i in range(8):
                p = tile.get(i * 2, j * 2)
                if p[3]:
                    img.set(20 + i, 21 + j, p)
    img.rect(20, 29, 8, 2, shade(prim, 0.7))     # belt
    img.rect(23, 29, 2, 2, acc)

    # arms 4x12x4 at (40,16) right and (32,48) left
    box(40, 16, 4, 4, 12, prim)
    box(32, 48, 4, 4, 12, prim)
    for ox, oy in ((44, 20), (36, 52)):
        img.rect(ox, oy + 8, 4, 2, acc)          # cuffs

    # legs 4x12x4 at (0,16) right and (16,48) left
    box(0, 16, 4, 4, 12, shade(sec, 0.85))
    box(16, 48, 4, 4, 12, shade(sec, 0.85))
    for ox, oy in ((4, 20), (20, 52)):
        img.rect(ox, oy + 9, 4, 3, shade(prim, 0.6))   # boots

    # overlay/hat layer stays transparent; add wear
    img.noise(0, 0, 64, 32, rng, 0.055)
    img.noise(16, 48, 32, 16, rng, 0.055)
    if style.get("cape_stripe"):
        img.rect(32, 20, 8, 12, acc)
    if style.get("armored"):
        img.rect(20, 20, 8, 4, shade(prim, 1.1))
        img.rect(44, 20, 4, 4, shade(prim, 1.1))
    return img


def wing_patch(img, colors):
    """Wing texture in the unused 0,32 block (matches the 10x10x1 wing cube UV)."""
    prim, sec, acc = [rgba(c) for c in colors]
    img.rect(0, 32, 24, 12, sec)
    img.vshade(0, 32, 24, 12, 1.15, 0.7)
    for i in range(4):
        img.rect(0, 34 + i * 2, 24, 1, shade(prim, 0.7))
    img.rect(0, 32, 2, 12, shade(prim, 1.15))
    img.rect(22, 32, 2, 12, shade(prim, 0.8))
    return img


def drone_skin(colors, seed):
    prim, sec, acc = [rgba(c) for c in colors]
    img = Img(32, 32)
    img.rect(0, 0, 32, 16, prim)
    img.vshade(0, 0, 32, 16, 1.15, 0.8)
    img.rect(8, 4, 8, 8, sec)
    img.disc(12, 8, 2.4, acc)
    img.rect(0, 16, 32, 8, shade(sec, 0.9))
    img.rect(0, 24, 32, 8, shade(prim, 0.8))
    for x in range(0, 32, 8):
        img.rect(x, 24, 4, 8, acc)
    img.noise(0, 0, 32, 32, Rng(seed), 0.07)
    return img


def bug_skin(colors, seed):
    prim, sec, acc = [rgba(c) for c in colors]
    img = Img(32, 32)
    img.rect(0, 0, 16, 12, prim)
    img.rect(16, 0, 16, 12, sec)
    for i in range(4):
        img.rect(16, i * 3, 16, 1, shade(prim, 0.7))
    img.rect(0, 12, 12, 8, shade(prim, 0.9))
    img.rect(12, 12, 20, 8, rgba(acc, 190))
    img.rect(0, 20, 32, 12, shade(sec, 0.85))
    img.disc(4, 4, 1.6, (20, 20, 25, 255))
    img.disc(9, 4, 1.6, (20, 20, 25, 255))
    img.noise(0, 0, 32, 32, Rng(seed), 0.08)
    return img


def beast_skin(colors, seed):
    """64x32 quadruped sheet: head at (0,0), body at (24,0), legs at (0,18)."""
    prim, sec, acc = [rgba(c) for c in colors]
    img = Img(64, 32)
    img.rect(0, 0, 24, 12, sec)                  # head cube (6x6x6)
    img.rect(6, 6, 6, 6, shade(sec, 1.1))        # muzzle/front face
    img.rect(7, 8, 2, 2, acc)                    # eyes
    img.rect(10, 8, 2, 2, acc)
    img.rect(24, 0, 40, 22, prim)                # body cube (6x8x14)
    img.vshade(24, 0, 40, 22, 1.1, 0.82)
    for i in range(6):
        img.rect(30 + i * 4, 0, 2, 22, shade(sec, 0.85))
    img.rect(0, 18, 12, 11, shade(prim, 0.8))    # shared leg cube (3x8x3)
    img.rect(3, 21, 3, 8, shade(sec, 0.9))
    img.rect(3, 27, 3, 2, shade(prim, 0.55))     # paw
    img.noise(0, 0, 64, 32, Rng(seed), 0.08)
    return img


def wraith_skin(colors, seed):
    prim, sec, acc = [rgba(c) for c in colors]
    img = Img(64, 64)
    img.rect(0, 0, 64, 64, rgba(prim, 0))
    img.rect(0, 0, 32, 16, prim)             # hood/head
    img.rect(8, 8, 8, 8, shade(prim, 0.5))
    img.rect(10, 11, 2, 2, acc)
    img.rect(13, 11, 2, 2, acc)
    img.rect(16, 16, 32, 22, sec)            # robe body cube (10x16x6)
    img.vshade(16, 16, 32, 22, 1.12, 0.72)
    for i in range(8):
        img.rect(16, 18 + i * 2, 32, 1, shade(prim, 0.8))
    img.rect(48, 16, 12, 15, shade(sec, 0.85))   # right sleeve (3x12x3)
    img.rect(0, 16, 12, 15, shade(sec, 0.7))     # left sleeve
    img.noise(0, 0, 64, 32, Rng(seed), 0.09)
    return img


def construct_skin(colors, seed):
    prim, sec, acc = [rgba(c) for c in colors]
    img = humanoid_skin(colors, {"glow_eyes": True, "visor": True, "armored": True},
                        seed)
    # seams
    for y in range(0, 32, 4):
        img.rect(16, y, 24, 1, rgba(acc, 120))
    img.glow(24, 24, 8, acc, 40)
    return img


MOB_STYLES = {
    "agent_dark": {"visor": True, "armored": True},
    "agent_light": {},
    "hero_suit": {"emblem_glyph": "star", "armored": True},
    "wakandan": {"mask": True, "glow_eyes": True, "emblem_glyph": "panther"},
    "asgardian": {"armored": True, "emblem_glyph": "hammer"},
    "mystic": {"hood": True, "emblem_glyph": "magic"},
    "atlantean": {"armored": True, "emblem_glyph": "trident"},
    "amazon": {"armored": True, "emblem_glyph": "ww"},
    "lantern": {"mask": True, "glow_eyes": True, "emblem_glyph": "lantern"},
    "bat_suit": {"mask": True, "emblem_glyph": "bat"},
    "hydra": {"visor": True, "armored": True, "emblem_glyph": "skull"},
    "aim": {"visor": True, "glow_eyes": True, "emblem_glyph": "atom"},
    "chitauri": {"mask": True, "glow_eyes": True, "armored": True},
    "ultron": {"visor": True, "glow_eyes": True, "armored": True, "emblem_glyph": "atom"},
    "ninja": {"mask": True, "hood": True},
    "symbiote": {"glow_eyes": True, "emblem_glyph": "venom"},
    "frost": {"glow_eyes": True},
    "dark_elf": {"mask": True, "glow_eyes": True},
    "thug": {},
    "joker_goon": {"mask": True, "emblem_glyph": "joker"},
    "inmate": {},
    "alien": {"glow_eyes": True},
    "doomsday": {"glow_eyes": True, "armored": True},
    "parademon": {"mask": True, "glow_eyes": True, "armored": True},
    "thanos": {"armored": True, "emblem_glyph": "gem"},
    "hela": {"glow_eyes": True, "emblem_glyph": "crown"},
    "kang": {"visor": True, "glow_eyes": True, "armored": True},
    "darkseid": {"glow_eyes": True, "armored": True, "emblem_glyph": "omega"},
    "brainiac": {"glow_eyes": True, "emblem_glyph": "node"},
    "ares": {"mask": True, "armored": True, "emblem_glyph": "sword"},
    "reverse_flash": {"mask": True, "glow_eyes": True, "emblem_glyph": "reverse_bolt"},
}


# ---------------------------------------------------------------------------
# blocks & particles
# ---------------------------------------------------------------------------


def ore_texture(base_hex, speck_hex, seed):
    img = Img(16, 16)
    base = rgba(base_hex)
    img.rect(0, 0, 16, 16, base)
    rng = Rng(seed)
    for _ in range(60):
        x, y = rng.randint(0, 15), rng.randint(0, 15)
        img.set(x, y, shade(base, 0.85 + rng.rand() * 0.3))
    speck = rgba(speck_hex)
    blobs = [(4, 4), (11, 6), (6, 11), (12, 12), (3, 9)]
    for (cx, cy) in blobs:
        r = 1.2 + rng.rand() * 1.1
        img.disc(cx, cy, r, speck)
        img.set(cx, cy, mix(speck, (255, 255, 255, 255), 0.45))
        img.set(cx + 1, cy + 1, shade(speck, 0.6))
    return img


def block_texture(colors, kind, seed):
    prim, sec, acc = [rgba(c) for c in colors]
    img = Img(16, 16)
    rng = Rng(seed)
    img.rect(0, 0, 16, 16, prim)
    img.noise(0, 0, 16, 16, rng, 0.08)
    if kind == "forge":
        img.rect(0, 0, 16, 3, shade(prim, 1.2))
        img.rect(0, 13, 16, 3, shade(prim, 0.7))
        img.rect(3, 5, 10, 6, sec)
        img.rect(4, 6, 8, 4, shade(sec, 1.3))
        img.disc(8, 8, 2.0, acc)
        img.glow(8, 8, 5, acc, 90)
        img.outline(0, 0, 16, 16, shade(prim, 0.6))
    elif kind == "metal":
        img.rect(1, 1, 14, 14, shade(prim, 1.05))
        img.outline(1, 1, 14, 14, shade(prim, 0.75))
        for (x, y) in ((3, 3), (12, 3), (3, 12), (12, 12)):
            img.set(x, y, sec)
        img.rect(5, 5, 6, 6, mix(prim, acc, 0.25))
    elif kind == "glow":
        img.rect(0, 0, 16, 16, prim)
        for _ in range(24):
            img.disc(rng.randint(1, 14), rng.randint(1, 14), rng.rand() * 1.6 + 0.6, acc)
        img.glow(8, 8, 10, acc, 70)
        img.outline(0, 0, 16, 16, shade(prim, 0.7))
    elif kind == "stone":
        for _ in range(40):
            x, y = rng.randint(0, 15), rng.randint(0, 15)
            img.disc(x, y, rng.rand() * 1.8 + 0.5, shade(prim, 0.8 + rng.rand() * 0.4))
        for _ in range(6):
            img.set(rng.randint(0, 15), rng.randint(0, 15), acc)
    return img


def particle_sprite(kind, color, seed="p"):
    """8x8 particle atlas cell."""
    img = Img(8, 8)
    c = rgba(color)
    hi = mix(c, (255, 255, 255, 255), 0.55)
    rng = Rng(seed)
    if kind == "spark":
        img.disc(4, 4, 2.6, c)
        img.disc(4, 4, 1.2, hi)
    elif kind == "ring":
        img.ring(4, 4, 3.4, 1, c)
        img.ring(4, 4, 2.0, 1, hi)
    elif kind == "shard":
        img.tri((4, 0), (7, 7), (1, 7), c)
        img.tri((4, 1), (6, 6), (2, 6), hi)
    elif kind == "smoke":
        for _ in range(16):
            img.blend(rng.randint(0, 7), rng.randint(0, 7), rgba(c, 170))
        img.disc(4, 4, 2.2, rgba(hi, 120))
    elif kind == "streak":
        img.rect(0, 3, 8, 2, c)
        img.rect(2, 3, 4, 1, hi)
    elif kind == "web":
        img.line(0, 0, 7, 7, c)
        img.line(7, 0, 0, 7, c)
        img.line(4, 0, 4, 7, hi)
        img.line(0, 4, 7, 4, hi)
    else:
        img.disc(4, 4, 3.0, c)
        img.disc(3, 3, 1.4, hi)
    return img
