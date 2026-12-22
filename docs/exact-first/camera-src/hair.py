"""Draw the messenger fixing his hair, on the first figure of naoya-punch.webp: eyes closed, one hand through the hair.
There is no sheet for this pose yet. One would replace this file.
Run from docs/exact-first, it writes camera-src/hair.json: python camera-src/hair.py"""
import json

cut = json.load(open('film-src/cut.json'))
UP = 8  # rows added above the head, for the hair that stands up
W = 59
BODY = [list(r) for r in ['.' * W] * UP + cut['punch'][0]]
H = len(BODY)


def limb(g, a, b, ra, rb, fill, shade, light=None):
    """A thick line from a to b with an outline, darker along its lower left."""
    (x0, y0), (x1, y1) = a, b
    inside = {}
    for y in range(H):
        for x in range(W):
            dx, dy = x1 - x0, y1 - y0
            p = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)))
            ex, ey = x - x0 - p * dx, y - y0 - p * dy
            r = ra + (rb - ra) * p
            d = (ex * ex + ey * ey) ** 0.5
            if d <= r:
                side = (-ex + ey) / r / 1.414
                inside[x, y] = shade if side > 0.42 else light if light and side < -0.6 else fill
    for (x, y) in inside:
        for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + i, y + j) not in inside and 0 <= x + i < W and 0 <= y + j < H:
                g[y + j][x + i] = 'k'
    for (x, y), c in inside.items():
        g[y][x] = c


def paint(g, x, y, rows):
    for j, row in enumerate(rows):
        for i, c in enumerate(row):
            if c != ' ' and 0 <= y + j < H and 0 <= x + i < W:
                g[y + j][x + i] = c


def body():
    """The figure without its arms, with its eyes closed."""
    g = [r[:] for r in BODY]
    for y in range(UP + 39, UP + 64):
        for x in range(W):
            if x < 19 or x > 37:
                g[y][x] = '.' if y < UP + 60 or x < 15 or x > 41 else g[y][x]
            elif x > 32 and y < UP + 57:
                g[y][x] = 'k' if x == 37 else 'W' if x > 34 or (x + y) % 7 == 0 else 'w'
        if y < UP + 57 and y > UP + 40:
            g[y][18] = 'k'
    for y in range(UP + 57, UP + 61):
        for x in range(36, 40):
            g[y][x] = 'k' if y == UP + 57 or x == 39 else 'n'
    # The closed eyes and calm brows.
    for y in range(UP + 22, UP + 31):
        for x in list(range(15, 25)) + list(range(29, 40)):
            if y > UP + 24 or g[y][x] in 'kwWsnegS':
                g[y][x] = 's'
    for x in (15, 16, 17, 18, 19, 20, 21):
        g[UP + 23 + (x < 17)][x] = 'b'
    for x in (31, 32, 33, 34, 35, 36, 37):
        g[UP + 23 + (x > 35)][x] = 'b'
    for x0, flip in ((15, 0), (31, 1)):
        rows = ['kk.....k', '.kkkkkk.', '..S..S..'] if not flip else ['k.....kk', '.kkkkkk.', '..S..S..']
        paint(g, x0, UP + 27, [r.replace('.', ' ') for r in rows])
    return g


def swept(g, k):
    """The hair in front pushed back: the forehead shows, and the hair stands up over the hand."""
    top = UP + (17 if k == 1 else 14)
    for y in range(top, UP + 27):
        for x in range(16, 41):
            brow = y >= UP + 23 and g[y][x] == 'b'
            if not brow and abs(x - 28) <= 11 - max(0, UP + 18 - y):
                g[y][x] = 's'
    for x in range(18, 39):
        y = top - (1 if 22 < x < 35 else 0)
        g[y][x] = 'k' if x % 5 else 'Y'
        g[y - 1][x] = 'Y'
    spikes = [(20, 4), (24, 6), (28, 5), (32, 7), (36, 5)] if k == 1 else [(17, 5), (21, 7), (25, 6), (29, 8), (33, 6), (37, 5)]
    for x, h in spikes:
        base = next(y for y in range(H) if g[y][x] != '.') + 2
        for j in range(h):
            half = (h - j) * 0.45
            for i in range(-3, 4):
                if abs(i + j * 0.35) <= half and 0 <= base - j < H:
                    g[base - j][x + i] = 'h' if i == 0 and j % 2 else 'y'
            for i in range(-4, 5):
                xx = x + i
                if g[base - j][xx] == '.' and (g[base - j][xx - 1] in 'yh' or g[base - j][xx + 1] in 'yh'):
                    g[base - j][xx] = 'k'
        tip = base - h
        g[tip][x - round(h * 0.35)] = 'k'


HAND = [  # the back of a hand, fingers spread upwards
    '    kk  kk      ',
    '   kssk kssk kk ',
    '   kssk ksskkssk',
    ' kkkssSkssSkssk ',
    'ksskkssSssSssSk ',
    'kssSksssssssssk ',
    ' kssSssssssssSk ',
    '  kssssssssssSk ',
    '  kSssssssssSk  ',
    '   kSsssssSSk   ',
    '    kSSSSSSk    ',
]


def lowered(g):
    """The other arm hangs at his side."""
    limb(g, (15, UP + 57), (15, UP + 62), 2.6, 2.4, 's', 'S')
    limb(g, (18, UP + 44), (14, UP + 55), 4.2, 5, 'w', 'W')


def pose(k):
    g = body()
    lowered(g)
    if k in (2, 3):
        swept(g, k - 1)
    elbow = [(47, UP + 44), (49, UP + 38), (50, UP + 30), (51, UP + 27), (49, UP + 42)][k]
    wrist = [(41, UP + 33), (42, UP + 23), (42, UP + 13), (44, UP + 10), (45, UP + 27)][k]
    hand = [(29, UP + 20), (29, UP + 11), (26, UP + 2), (31, UP - 1), (37, UP + 15)][k]
    mid = tuple(e + (w - e) * 0.45 for e, w in zip(elbow, wrist))
    limb(g, (36, UP + 44), elbow, 4.4, 5, 'w', 'W')
    limb(g, mid, wrist, 3, 2.7, 's', 'S')
    limb(g, elbow, mid, 5, 5.2, 'w', 'W')
    paint(g, *hand, HAND)
    return [''.join(r) for r in g]


if __name__ == '__main__':
    poses = {f'hair{k}': pose(k) for k in range(5)}
    json.dump(poses, open('camera-src/hair.json', 'w'), separators=(',', ':'))
