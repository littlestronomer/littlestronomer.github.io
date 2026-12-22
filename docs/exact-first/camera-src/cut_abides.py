"""Cut abides-front.webp and abides-side-back.webp, the opponent in the fight, into palette sprites (camera-src/abides.json).
His purple becomes the orange that stands for ABIDES everywhere on the page.
Run from docs/exact-first: uv run --no-project --with pillow --with numpy --with scipy python camera-src/cut_abides.py [preview.png]"""
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

# letter: (its color on the sheet, its color on the page)
COLORS = {
    'k': ('#161214', '#111111'),
    'α': ('#3a2422', '#33201f'),  # hair
    'β': ('#553a36', '#553832'),
    'γ': ('#7c5a4e', '#80594a'),
    'η': ('#2a1438', '#7a370d'),  # scarf and vest
    'δ': ('#3f2456', '#ad5518'),
    'ε': ('#573271', '#ee8630'),
    'ζ': ('#a07cb4', '#ffd3a3'),
    'θ': ('#f1ece2', '#f4efe6'),  # sleeves and trousers
    'ι': ('#b9b5ae', '#b9b2ab'),
    'κ': ('#85827e', '#837c78'),
    'λ': ('#fcdcb9', '#fbdab8'),  # skin
    'μ': ('#dcab86', '#dca780'),
    'ν': ('#6e4d33', '#74502f'),  # boots
    'ξ': ('#4c3322', '#4b311f'),
    'ο': ('#a5586a', '#a8505c'),  # around the eyes
    'e': ('#ffffff', '#ffffff'),
}
SCALE = 3.76  # sheet pixels to one of ours: without the tufts of hair he is 96 tall

rgb = lambda h: [int(h[i : i + 2], 16) for i in (1, 3, 5)]
KEYS = list(COLORS)
SHEET = np.array([rgb(COLORS[k][0]) for k in KEYS], float)


def cut(sheet, left, right, middle, bottom, w, h=107):
    """The figure between left and right as w x h letters, its middle in the middle and its feet on the last row."""
    a = sheet[:, left:right]
    # Green is the background, and so is its soft rim on every edge.
    solid = nd.binary_opening(a[..., 1] - np.maximum(a[..., 0], a[..., 2]) < 18)
    solid[:156] = solid[601:] = False  # the frame
    label, n = nd.label(solid)
    solid = label == 1 + np.argmax(nd.sum(solid, label, range(1, n + 1)))
    rows = []
    for j in range(h):
        row = ''
        for i in range(w):
            y0, y1 = (bottom - (h - j) * SCALE, bottom - (h - j - 1) * SCALE)
            x0, x1 = (middle - left + (i - w / 2) * SCALE, middle - left + (i + 1 - w / 2) * SCALE)
            at = (slice(max(0, round(y0)), max(0, round(y1))), slice(max(0, round(x0)), max(0, round(x1))))
            part = solid[at]
            if not part.size or part.mean() < 0.5:
                row += '.'
                continue
            near = ((a[at][part][:, None] - SHEET[None]) ** 2).sum(2).argmin(1)
            votes = np.bincount(near, minlength=len(KEYS)).astype(float)
            votes[0] *= 1.3  # keeps thin lines whole
            row += KEYS[int(votes.argmax())]
        rows.append(row)
    return rows


def tidy(rows):
    """A thin black line all round, and no single pixels that match nothing beside them, except in the face."""
    h, w = len(rows), len(rows[0])
    at = lambda j, i: rows[j][i] if 0 <= j < h and 0 <= i < w else '.'
    out = []
    for j in range(h):
        line = ''
        for i in range(w):
            c = at(j, i)
            beside = [at(j - 1, i), at(j + 1, i), at(j, i - 1), at(j, i + 1)]
            if c != '.' and '.' in beside:
                c = 'k'
            elif c not in '.ke' and c not in beside and j > 45:
                c = max(sorted(set(beside)), key=beside.count)
            line += c
        out.append(line)
    return out


load = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
FRONT, SIDE = load('abides-front.webp'), load('abides-side-back.webp')
POSES = {
    'abides-guard': (FRONT, 12, 220, 115, 583, 64),
    'abides-wind': (FRONT, 235, 443, 334, 583, 64),
    'abides-half': (FRONT, 457, 665, 566, 583, 64),
    'abides-punch': (FRONT, 680, 887, 789, 583, 64),
    'abides-hit': (FRONT, 902, 1109, 1005, 583, 64),
    'abides-thrown': (FRONT, 1125, 1331, 1228, 523, 64, 78),
    'abides-side0': (SIDE, 13, 331, 160, 583, 104),
    'abides-side1': (SIDE, 347, 664, 462, 583, 104),
    'abides-back0': (SIDE, 681, 997, 838, 583, 82),
    'abides-back1': (SIDE, 1014, 1331, 1152, 583, 82),
}

# The sheets have no run, so one is made of the side view: the same body, arms that swing, and legs drawn here.
# Each step: the knee and the ankle of the near leg, how far its boot is turned, the same for the far leg,
# and how many degrees the near and the far arm swing forward.
HIP = (50, 75)
STEPS = [
    ((62, 84), (65, 96), -12, (45, 86), (32, 91), 62, -14, 10),
    ((55, 85), (50, 97), 0, (58, 84), (45, 91), 48, 0, 0),
    ((45, 86), (32, 91), 62, (62, 84), (65, 96), -12, 14, -14),
    ((58, 84), (45, 91), 48, (55, 85), (50, 97), 0, 0, 0),
]


def paste(under, over, dx=0, dy=0):
    """Lay one drawing over another, moved by dx and dy."""
    for y, x in zip(*np.nonzero(over != '.')):
        if 0 <= y + dy < under.shape[0] and 0 <= x + dx < under.shape[1]:
            under[y + dy, x + dx] = over[y, x]


def swing(arm, shoulder, degrees):
    """An arm turned around its shoulder, with its black line made whole again."""
    if not degrees:
        return arm
    y, x = np.mgrid[: arm.shape[0], : arm.shape[1]]
    c, s = np.cos(np.radians(degrees)), np.sin(np.radians(degrees))
    u, v = x - shoulder[0], y - shoulder[1]
    fx, fy = np.rint(shoulder[0] + u * c - v * s).astype(int), np.rint(shoulder[1] + v * c + u * s).astype(int)
    out = arm[fy.clip(0, arm.shape[0] - 1), fx.clip(0, arm.shape[1] - 1)]
    on = out != '.'
    out[on & ~nd.binary_erosion(on) & (v > 3)] = 'k'
    return out


def leg(shape, boot, knee, ankle, turn, near):
    """A balloon trouser leg and its boot, with a black line round them."""
    y, x = np.mgrid[: shape[0], : shape[1]]
    out = np.full(shape, '.', object)

    def limb(a, b, ra, rb):
        (ax, ay), (bx, by) = a, b
        t = np.clip(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        return np.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < ra + (rb - ra) * t

    # The trousers end a little above the ankle.
    cuff = tuple(k + (a - k) * 0.55 for k, a in zip(knee, ankle))
    out[limb(cuff, ankle, 2.6, 2.6)] = 'ι' if near else 'κ'
    cloth = limb(HIP, knee, 9, 8.6) | limb(knee, cuff, 8.6, 6)
    lit = limb((HIP[0], HIP[1] - 2), (knee[0], knee[1] - 3), 8, 7)
    out[cloth] = 'ι' if near else 'κ'
    out[cloth & lit] = 'θ' if near else 'ι'
    # The boot, turned around the ankle.
    c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn))
    u, v = x - ankle[0], y - ankle[1]
    bx, by = np.rint(u * c + v * s + 4).astype(int), np.rint(v * c - u * s).astype(int)
    on = (bx >= 0) & (by >= 0) & (bx < boot.shape[1]) & (by < boot.shape[0])
    for j, i in zip(*np.nonzero(on)):
        if boot[by[j, i], bx[j, i]] != '.':
            out[j, i] = boot[by[j, i], bx[j, i]]
    out[nd.binary_dilation(out != '.') & (out == '.')] = 'k'
    return out


def run(side):
    """Four steps of a heavy jog, from the side view."""
    g = np.array([list(row) for row in side], object)
    y, x = np.mgrid[: g.shape[0], : g.shape[1]]

    def only(m):
        label, n = nd.label(m & (g != '.'))
        return np.where(label == 1 + np.argmax(nd.sum(label > 0, label, range(1, n + 1))), g, '.')

    boot = g[97:105, 63:78]
    cloth = np.isin(g, list('ηδεζ'))
    skirt = (y >= 69) & nd.binary_dilation(cloth & (x > 41)) & (x > 40) & (x < 66) & (y < 82)
    skirt &= cloth | (g == 'k')
    near_arm = (x < 45) & (y >= 46) & (y < 74) & ~cloth & ~((x > 38) & (y > 69))
    far_arm = (x > 61) & (y >= 52) & (y < 74) & ~cloth
    torso = only((y < 69) & ~near_arm & ~far_arm | skirt)
    # What the near arm hides.
    torso[(x >= 40) & (x < 46) & (y >= 50) & (y < 72) & (torso == '.')] = 'δ'
    torso[(x == 39) & (y >= 50) & (y < 72)] = 'k'
    # Out of breath.
    torso[42, 62:66], torso[43, 62:65] = 'ξ', 'ο'
    frames = []
    for knee, ankle, turn, knee2, ankle2, turn2, turn3, turn4 in STEPS:
        # His weight comes down on every step.
        down = 2 if turn3 else 0
        out = np.full(g.shape, '.', object)
        paste(out, swing(only(far_arm), (63, 55), turn4), dy=down)
        paste(out, leg(g.shape, boot, knee2, ankle2, turn2, False))
        paste(out, leg(g.shape, boot, knee, ankle, turn, True))
        paste(out, torso, dy=down)
        paste(out, swing(only(near_arm), (38, 48), turn3), dy=down)
        frames.append([''.join(row) for row in out])
    return frames


if __name__ == '__main__':
    art = {name: tidy(cut(*box)) for name, box in POSES.items()}
    art |= {f'abides-run{i}': rows for i, rows in enumerate(run(art['abides-side0']))}
    palette = {k: v[1] for k, v in COLORS.items() if k not in 'ke'}
    json.dump({'pal': palette, 'art': art}, open('camera-src/abides.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    if len(sys.argv) > 1:
        size = 3
        picture = Image.new('RGB', (5 * 106 * size, 3 * 110 * size), '#10246e')
        for n, rows in enumerate(art.values()):
            for y, row in enumerate(rows):
                for x, c in enumerate(row):
                    if c != '.':
                        X, Y = (n % 5 * 106 + x) * size, (n // 5 * 110 + y) * size
                        picture.paste(tuple(rgb(COLORS[c][1])), (X, Y, X + size, Y + size))
        picture.save(sys.argv[1])
