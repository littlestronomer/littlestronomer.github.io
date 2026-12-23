import { print } from './boards.js'
import { alive } from './clock.js'
import { gateGlass, mail, ourLetter, still, trader } from './drawings.js'
import { box, calm, cam, canvas, ease, once, RAD, ramp, rand, stand, toCamera, wall, wide, word } from './engine.js'
import { BLUE, GOLD, GREEN, INK, ORANGE, RED, WHITE } from './palette.js'
import { each, GATE_PLACE, GATE_TIME, here, landmark, near, PLACE } from './road.js'

const RULES = [
  [
    'RANDOM NUMBERS',
    (q) => {
      for (const [x, k] of [
        [
          8,
          [
            [0, 0],
            [1, 1],
            [2, 2],
          ],
        ],
        [
          44,
          [
            [0, 0],
            [2, 0],
            [1, 1],
            [0, 2],
            [2, 2],
          ],
        ],
      ]) {
        box(q, INK, x, 8, 30, 30)
        box(q, WHITE, x + 2, 10, 26, 26)
        k.forEach(([a, b]) => box(q, x < 9 ? INK : RED, x + 5 + a * 8, 13 + b * 8, 5, 5))
      }
    },
  ],
  [
    'EVENT ORDER',
    (q) => {
      q.drawImage(mail(GOLD), 6, 8)
      q.drawImage(mail('#8fc4ff'), 50, 20)
      q.drawImage(word('1', INK, 16, '#f7f0df'), 14, 26)
      q.drawImage(word('2', INK, 16, '#f7f0df'), 58, 2)
    },
  ],
  [
    'MESSAGE IDS',
    (q) => {
      q.drawImage(word('#1042', INK, 24, '#f7f0df'), 3, 10)
    },
  ],
  [
    'BUSY AGENTS',
    (q) => {
      q.drawImage(trader(1), 0, 0, 40, 38, 2, 4, 40, 38)
      for (let i = 0; i < 3; i++) q.drawImage(mail(i ? '#efe8d0' : GOLD), 44 + i * 4, 26 - i * 8)
    },
  ],
  [
    'ORDER BOOK',
    (q) => {
      for (let i = 0; i < 4; i++) {
        box(q, GREEN, 8 + i * 9, 38 - (4 - i) * 7, 7, (4 - i) * 7)
        box(q, RED, 46 + i * 9, 38 - (i + 1) * 7, 7, (i + 1) * 7)
      }
    },
  ],
  [
    'ROUNDING',
    (q) => {
      q.drawImage(word('0.5=0', INK, 18, '#f7f0df'), 8, 2)
      q.drawImage(word('1.5=2', INK, 18, '#f7f0df'), 8, 22)
    },
  ],
  [
    'TRACE ROWS',
    (q) => {
      for (let i = 0; i < 5; i++) {
        box(q, i == 4 ? BLUE : '#b9ab92', 8, 7 + i * 7, 18, 4)
        box(q, i == 4 ? BLUE : '#8f8270', 30, 7 + i * 7, 28 + rand(i) * 14, 4)
      }
    },
  ],
]

// What each rule looks like when it is kept: a little scene that loops, on a stone slab.
const die = (q, x, y, n, c) => {
  box(q, INK, x, y, 26, 26)
  box(q, c, x + 1, y + 1, 24, 24)
  box(q, WHITE, x + 3, y + 3, 20, 20)
  for (const [a, b] of [
    [[1, 1]],
    [
      [0, 0],
      [2, 2],
    ],
    [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    [
      [0, 0],
      [2, 0],
      [0, 2],
      [2, 2],
    ],
    [
      [0, 0],
      [2, 0],
      [1, 1],
      [0, 2],
      [2, 2],
    ],
    [
      [0, 0],
      [2, 0],
      [0, 1],
      [2, 1],
      [0, 2],
      [2, 2],
    ],
  ][n])
    box(q, INK, x + 5 + a * 6, y + 5 + b * 6, 4, 4)
}

const DEMOS = [
  (q, u) => {
    const f = Math.floor(u * 2.5)
    const n = Math.floor(rand(f, 4) * 6)
    const h = Math.abs(Math.sin(u * 2.5 * 3.1416)) * 12
    die(q, 12, 40 - h, n, ORANGE)
    die(q, 52, 40 - h, n, BLUE)
  },
  (q, u) => {
    const p = u % 2.4
    for (const [k, x, c, s] of [
      [1, 54, '#efe8d0', '42'],
      [0, 10, GOLD, '17'],
    ]) {
      const h = Math.sin(3.1416 * ramp(p, 0.2 + k * 0.8, 0.9 + k * 0.8)) * 16
      q.drawImage(mail(c), x, 48 - h)
      print(q, s, c == GOLD ? GOLD : WHITE, x + 13, 24 - h, 0.5)
    }
  },
  (q, u) => {
    const p = u % 1.8
    const d = ease(ramp(p, 0.3, 0.6)) * (1 - ease(ramp(p, 1.3, 1.7)))
    q.drawImage(ourLetter(1), 27, 38)
    const y = 3 + d * 14
    {
      const w = word('#1042', INK, 20, '#6fb7ff')
      box(q, INK, (40 - w.width / 2) | 0, y - 2, w.width + 10, 26)
      box(q, '#6fb7ff', ((40 - w.width / 2) | 0) + 1, y - 1, w.width + 8, 24)
      q.drawImage(w, (45 - w.width / 2) | 0, y - 1)
    }
  },
  (q, u) => {
    const p = u % 2
    const k = Math.sin(3.1416 * ramp(p, 0.1, 1.1))
    const free = p > 1.35
    q.drawImage(trader(3, free ? 1 : 0), 50, 11)
    q.drawImage(
      mail(),
      Math.round(free ? 30 + ramp(p, 1.35, 1.7) * 12 : 4 + k * 28),
      Math.round(34 - (free ? ramp(p, 1.35, 1.7) * 12 : 0)),
    )
    if (!free) print(q, 'BUSY', '#ff7a70', 68, -8, 0.5)
  },
  (q, u) => {
    const p = u % 2.2
    q.drawImage(trader(0, p > 0.4 ? 1 : 0), 4, 11)
    q.drawImage(trader(2, p > 1.2 ? 1 : 0), 48, 11)
    if (p > 0.4) print(q, '1', GOLD, 24, -8, 0.5)
    if (p > 1.2) print(q, '2', WHITE, 68, -8, 0.5)
  },
  (q, u) => {
    const f = Math.floor(u / 1.3) % 2
    const b = u % 1.3 > 0.6
    box(q, INK, 8, 16, 74, 40)
    box(q, '#f7f0df', 10, 18, 70, 36)
    const w = word(f ? (b ? '4' : '3.5') : b ? '2' : '2.5', b ? '#1f6fd0' : INK, 30, '#f7f0df')
    q.drawImage(w, (45 - w.width / 2) | 0, 20)
  },
  (q, u) => {
    const n = 1 + (Math.floor(u / 0.7) % 4)
    const k = Math.min(3, n)
    box(q, INK, 4, 40, 82, 18)
    for (let i = 0; i < 3; i++) box(q, i < k ? (k == 3 ? GREEN : '#6fb7ff') : '#2b2b3a', 6 + i * 26, 42, 25, 14)
    print(q, k == 3 ? 'FILLED' : 'PARTIAL', k == 3 ? GREEN : WHITE, 45, 16, 0.5)
  },
]

const demo = (i, seconds) => {
  const c = once('demo' + i, () => canvas(90, 86, () => {}))
  const q = c.getContext('2d')
  q.clearRect(0, 0, 90, 86)
  q.save()
  q.translate(0, 10)
  box(q, INK, 2, 65, 86, 11)
  box(q, '#8f867c', 3, 66, 84, 9)
  box(q, '#b5aa9c', 3, 66, 84, 3)
  DEMOS[i](q, calm ? 1.25 : seconds)
  q.restore()
  return c
}

export const gateTex = (i, on) =>
  once('gate' + i + on, () =>
    canvas(260, 214, (q) => {
      const V = '#c8452f'
      const D = '#8f2a22'
      const L = '#e8705a'
      for (const x of [26, 214]) {
        box(q, INK, x - 1, 34, 22, 180)
        box(q, V, x + 1, 34, 18, 180)
        box(q, L, x + 3, 34, 4, 180)
        box(q, D, x + 14, 34, 5, 180)
        box(q, '#2a2330', x - 1, 196, 22, 18)
      }
      box(q, INK, 14, 52, 232, 16)
      box(q, V, 16, 54, 228, 11)
      box(q, D, 16, 61, 228, 4)
      for (let x = 0; x < 260; x++) {
        const b = Math.round(((x - 130) / 130) ** 2 * -10) + 10
        box(q, INK, x, b, 1, 34)
        box(q, '#2a2330', x, b + 1, 1, 6)
        box(q, V, x, b + 7, 1, 24)
        box(q, L, x, b + 7, 1, 2)
        box(q, D, x, b + 27, 1, 4)
      }
      const w = word(RULES[i][0], '#fff4d6', 24, '#5c1a16')
      q.drawImage(w, (130 - w.width / 2) | 0, 12)
      box(q, INK, 88, 64, 84, 50)
      box(q, '#f7f0df', 90, 66, 80, 46)
      const c = canvas(80, 46, RULES[i][1])
      q.drawImage(c, 90, 66)
      for (const x of [46, 196]) {
        box(q, INK, x, 72, 18, 24)
        box(q, on ? BLUE : '#5c5148', x + 2, 75, 14, 18)
        if (on) box(q, '#d5eeff', x + 5, 79, 8, 10)
      }
    }),
  )

export const ruleGates = RULES.length

const lantern = () =>
  once('ston', () =>
    canvas(30, 52, (q) => {
      for (const [x, y, w, h] of [
        [5, 0, 20, 6], [1, 5, 28, 7], [6, 11, 18, 15], [2, 25, 26, 6], [11, 30, 8, 16], [5, 45, 20, 7],
      ]) {
        box(q, INK, x - 1, y, w + 2, h)
        box(q, '#8f867c', x, y + 1, w, h - 1)
        box(q, '#b5aa9c', x, y + 1, w * 0.4, h - 1)
      }
      box(q, '#ffe9b0', 10, 14, 10, 9)
    }),
  )

const pine = () =>
  once('pine', () =>
    canvas(60, 120, (q) => {
      box(q, '#5a4038', 27, 70, 7, 50)
      for (let k = 0; k < 5; k++) {
        const w = 60 - k * 10
        const y = 62 - k * 14
        box(q, '#2f4a44', 30 - w / 2, y, w, 14)
        box(q, '#4a6c5c', 30 - w / 2, y, w * 0.6, 5)
        box(q, '#223834', 30 - w / 2, y + 11, w, 3)
      }
    }),
  )

// Seven gates, one for each rule that is easy to miss.
export function gates({ t }) {
  GATE_PLACE.forEach((place, i) => {
    if (place - here > 3600) return
    const z = landmark(place)
    // In a tall picture the gate would fill the upper half and flash by. There you see through it when it comes that near.
    const d = toCamera(0, z)[1]
    const a = wide ? 1 : ramp(d, RAD * 0.6, RAD * 1.6)
    if (near(z, 1250) && a > 0) wall(-106, z, 106, z, 0, 168, gateTex(i, here > z - 30 ? 1 : 0), { fog: 2400, a })
    const go = t - GATE_TIME[i]
    if (z - here < 700 && go < 0.6)
      wall(-73, z + 0.5, 73, z + 0.5, 0, 130, gateGlass(go <= 0 ? 0 : Math.min(7, 1 + Math.floor(go * 13))), {
        a: ramp(z - here, 700, 520) * (1 - ramp(go, 0.12, 0.55)) * (wide ? 1 : ramp(d, RAD * 0.3, RAD)),
      })
    if (near(z, 900)) {
      const s = i % 2 ? -1 : 1
      const x = s * 46
      const q = z + 46
      const d = toCamera(x, q)[1]
      wall(x - 23, q, x + 23, q, 1, 69, still('back', i % 4, 'r', 1), { a: ramp(d, 60, 110) })
    }
  })
  GATE_PLACE.forEach((place, i) => {
    if (place - here > 3600) return
    const q = landmark(place + 700)
    if (near(q, 900) && q > cam.z) {
      const s = i % 2 ? 1 : -1
      // On the right they stand further out, or he would run in front of them.
      const x = wide ? (s < 0 ? -64 : 128) : s < 0 ? -24 : 56
      const a = ramp(toCamera(x, q)[1], wide ? 70 : 126, wide ? 120 : 165)
      if (a > 0) stand(demo(i, alive()), x, 2, q, wide ? 1 : 0.8, { a })
    }
  })
  each(PLACE.rules, PLACE.proof - 160, 370, (z, i) => {
    for (const s of [-1, 1]) {
      stand(lantern(), s * 150, 0, z)
      if (rand(i, s + 2) > 0.4) stand(pine(), s * (196 + rand(i) * 40), 0, z + 170, 1.15)
    }
  })
}
