/* Everything that stands along the road, drawn once each on a small canvas. The people come from sprites.js. */
import { box, canvas, clamp, dither, once, rand, smeared, word } from './engine.js'
import { BLUE, GOLD, GREEN, INK, ORANGE, RED, VIOLET, WHITE } from './palette.js'
import { spr } from './sprites.js'

const sharpFacade = (i) =>
  once('fac' + i, () =>
    canvas(128, 176 + Math.floor(rand(i, 8) * 4) * 16, (q) => {
      const h = q.canvas.height
      const b = ['#2b2458', '#3a2350', '#232c62', '#3d2a47'][i % 4]
      const d = ['#1c1740', '#28173a', '#171d47', '#2a1c33'][i % 4]
      box(q, b, 0, 0, 128, h)
      dither(q, d, 0, 0, 128, h, (x, y) => 0.15 + y * 0.6)
      box(q, '#5a4a86', 0, 0, 128, 3)
      for (let y = 16; y < h - 64; y += 24)
        for (let k = 0; k < 5; k++) {
          const x = 9 + k * 23
          const r = rand(i * 13 + k * 3 + y, 5)
          box(q, d, x - 2, y - 2, 18, 20)
          box(q, r > 0.62 ? '#ffd98a' : r > 0.5 ? '#ff9d6b' : r > 0.44 ? '#7cc8ee' : '#14112e', x, y, 14, 16)
          if (r > 0.44) box(q, '#fff2cf', x, y, 14, 3)
          box(q, d, x + 6, y, 2, 16)
          box(q, '#5a4a86', x - 3, y + 18, 20, 2)
        }
      const a = ['#d2564f', '#3f86ff', GOLD, '#58b08a'][(i * 3) % 4]
      box(q, '#120f28', 4, h - 50, 120, 50)
      box(q, '#ffe2a0', 10, h - 34, 56, 28)
      dither(q, '#ff9d6b', 10, h - 34, 56, 28, (x, y) => y * 0.8)
      box(q, '#120f28', 36, h - 34, 3, 28)
      box(q, '#6b4a3a', 82, h - 38, 28, 38)
      box(q, '#ffd98a', 87, h - 32, 18, 14)
      for (let k = 0; k < 12; k++) {
        box(q, k % 2 ? '#efe8d0' : a, 4 + k * 10, h - 54, 10, 12)
        box(q, k % 2 ? '#efe8d0' : a, 5 + k * 10, h - 42, 8, 3)
      }
    }),
  )

// Walls can be blurred, 0 to 6, for when they rush past. From 3 on the windows of a floor run into one another.
const walls = (name, sharp, px) => (i, b) =>
  b ? once(name + i + 'b' + b, () => smeared(sharp(i), b * px)) : sharp(i)

export const facade = walls('fac', sharpFacade, 15)

const sharpHall = () =>
  once('hall', () =>
    canvas(192, 200, (q) => {
      box(q, '#cbc4b4', 0, 0, 192, 200)
      dither(q, '#a89f90', 0, 0, 192, 200, (x, y) => 0.1 + 0.5 * Math.abs(x - 0.5))
      box(q, '#efe9da', 0, 0, 192, 6)
      box(q, '#14122f', 0, 14, 192, 16)
      for (let i = 0; i < 13; i++) box(q, i % 3 ? '#6fb7ff' : GOLD, 5 + i * 15, 18 + rand(i) * 4, 8, 2 + rand(i + 3) * 6)
      const A = (c, x, w, y) => {
        const r = w / 2
        for (let j = 0; j < 200 - y; j++) {
          const k = j < r ? Math.sqrt(r * r - (r - j) ** 2) : r
          box(q, c, x + r - k, y + j, k * 2, 1)
        }
      }
      A('#6d6558', 33, 126, 48)
      A('#1a1738', 39, 114, 55)
      dither(q, '#3a3180', 39, 112, 114, 88, (x, y) => y * 0.7)
      box(q, '#8d8476', 0, 190, 192, 10)
    }),
  )

export const hallTex = walls('hall', sharpHall, 6)

export const column = () =>
  once('col', () =>
    canvas(36, 230, (q) => {
      const c = ['#8d8476', '#c9c1b0', '#f6f2e6', WHITE, '#e9e2d2', '#c9c1b0', '#a0978a', '#756c60']
      box(q, '#23222c', 3, 0, 30, 230)
      for (let i = 0; i < 8; i++) {
        box(q, c[i], 4 + i * 3.5, 10, 4, 210)
        if (i < 7) dither(q, c[i + 1], 4 + i * 3.5 + 2, 10, 2, 210, 0.5)
      }
      for (const y of [0, 216]) {
        box(q, '#23222c', 0, y, 36, 14)
        box(q, '#f6f2e6', 1, y + 1, 34, 5)
        box(q, '#a0978a', 1, y + 6, 34, 6)
      }
    }),
  )

export const lamp = () =>
  once('lamp', () =>
    canvas(24, 120, (q) => {
      dither(q, '#ffd98a', 0, 0, 24, 34, (x, y) => 0.5 - Math.hypot(x - 0.5, y - 0.45) * 0.9)
      box(q, '#0d0b20', 10, 26, 4, 94)
      box(q, '#0d0b20', 6, 114, 12, 6)
      box(q, '#0d0b20', 5, 8, 14, 18)
      box(q, '#ffe9b0', 7, 10, 10, 14)
      box(q, WHITE, 9, 12, 6, 8)
    }),
  )

export const trader = (i, up = 0) => spr('trader' + (i % 6) + (up ? 1 : 0))

export const mail = (c = '#efe8d0', s = '#c9484a') =>
  once('mail' + c + s, () =>
    canvas(24, 18, (q) => {
      box(q, INK, 0, 0, 24, 18)
      box(q, c, 1, 1, 22, 16)
      for (let i = 0; i < 11; i++) {
        box(q, INK, 1 + i, 1 + i * 0.8, 1, 1)
        box(q, INK, 22 - i, 1 + i * 0.8, 1, 1)
      }
      box(q, s, 10, 8, 4, 4)
    }),
  )

export const chip = (a, b, c) =>
  once('chip' + a + b + c, () => {
    const A = word(a, c, 16, INK)
    const B = word(b, c, 16, INK)
    const w = Math.max(A.width, B.width) + 8
    return canvas(w, 38, (q) => {
      box(q, c, 0, 0, w, 38)
      box(q, INK, 1, 1, w - 2, 36)
      q.drawImage(A, ((w - A.width) / 2) | 0, 3)
      q.drawImage(B, ((w - B.width) / 2) | 0, 20)
    })
  })

// Our order: bigger, golden, and never out of sight.
export const ourLetter = (v = 0) =>
  once('hero' + v, () =>
    canvas(36, 28, (q) => {
      const A = v == 2 ? '#ff9a90' : GOLD
      const B = v == 2 ? '#c9605a' : '#c99a20'
      const D = v == 1 ? '#2f9a68' : v == 2 ? WHITE : RED
      box(q, WHITE, 0, 1, 36, 26)
      box(q, WHITE, 1, 0, 34, 28)
      box(q, INK, 1, 1, 34, 26)
      box(q, A, 3, 3, 30, 22)
      dither(q, B, 3, 14, 30, 11, (x, y) => 0.1 + y * 0.5)
      box(q, v == 2 ? '#ffd0ca' : '#ffe98a', 3, 3, 30, 1)
      for (let i = 0; i < 15; i++) {
        box(q, INK, 3 + i, 3 + i * 0.78, 1.6, 1.6)
        box(q, INK, 32 - i, 3 + i * 0.78, 1.6, 1.6)
      }
      box(q, INK, 14, 11, 8, 8)
      box(q, D, 15, 12, 6, 6)
      if (v == 1)
        for (const [x, y] of [
          [16, 15], [17, 16], [18, 14], [19, 13],
        ])
          box(q, WHITE, x, y, 1, 1)
      else box(q, v == 2 ? '#ffd0ca' : '#ff8f8f', 16, 13, 2, 1)
    }),
  )

// The same letter in his pocket: the top half looks out.
export const pocket = (v) =>
  once('pocket' + v, () =>
    canvas(15, 12, (q) => {
      box(q, WHITE, 1, 0, 13, 9)
      box(q, INK, 2, 1, 11, 8)
      box(q, GOLD, 3, 2, 9, 7)
      box(q, '#ffe98a', 3, 2, 9, 1)
      for (let i = 0; i < 4; i++) {
        box(q, INK, 3 + i, 3 + i * 0.8, 1, 1)
        box(q, INK, 11 - i, 3 + i * 0.8, 1, 1)
      }
      box(q, v ? '#2f9a68' : RED, 6, 5, 3, 3)
      box(q, INK, 1, 8, 13, 4)
      box(q, '#30365a', 2, 9, 11, 2)
      box(q, '#5a628f', 2, 9, 11, 1)
    }),
  )

export const bigPocket = () =>
  once('bigpocket', () =>
    canvas(40, 26, (q) => {
      q.drawImage(ourLetter(1), 2, 0)
      box(q, INK, 0, 17, 40, 9)
      box(q, '#30365a', 1, 18, 38, 7)
      box(q, '#5a628f', 1, 18, 38, 1)
      for (let i = 0; i < 9; i++) box(q, '#6f78a8', 3 + i * 4, 21, 2, 1)
    }),
  )

export const plate = (a, b, c, ink = INK) =>
  once('pl' + a + b + c, () =>
    canvas(10, 10, (q) => {
      const A = word(a, ink, 22, c)
      const B = b ? word(b, ink, 14, c) : null
      const w = 78
      const h = 46
      q.canvas.width = w
      q.canvas.height = h
      box(q, WHITE, 0, 0, w, h)
      box(q, INK, 2, 2, w - 4, h - 4)
      box(q, c, 4, 4, w - 8, h - 8)
      q.drawImage(A, ((w - A.width) / 2) | 0, 3)
      if (B) q.drawImage(B, ((w - B.width) / 2) | 0, 26)
    }),
  )

export const tag = (txt, c = WHITE) => word(txt, c, 16)

const sharpChart = (i) =>
  once('ch' + i, () =>
    canvas(150, 60, (q) => {
      box(q, '#d5eeff', 0, 0, 150, 60)
      box(q, '#0b1230', 2, 2, 146, 56)
      for (let k = 1; k < 4; k++) box(q, '#1b2c5c', 2, 2 + k * 14, 146, 1)
      for (let x = 4; x < 146; x++) {
        const v = 30 + 12 * Math.sin(x / (14 + rand(i) * 12) + i) + 7 * Math.sin(x / 8 + i * 2)
        box(q, ORANGE, x, v - 2, 1, 6)
        box(q, BLUE, x, v - 1, 1, 3)
      }
      box(q, BLUE, 132, 4, 14, 12)
      for (let k = 0; k < 6; k++) box(q, WHITE, 134 + k * 1.7, k < 2 ? 9 + k * 2 : 13 - (k - 1) * 1.6, 2, 2)
    }),
  )

export const chartTex = walls('ch', sharpChart, 5)

export const bug = () =>
  once('bug', () =>
    canvas(38, 44, (q) => {
      box(q, '#bfe4ff', 4, 0, 30, 38)
      box(q, '#16285c', 6, 2, 26, 34)
      box(q, '#3f6fc4', 8, 4, 3, 28)
      box(q, INK, 0, 36, 38, 8)
      box(q, '#c9a05a', 1, 37, 36, 6)
      for (let k = 0; k < 3; k++) {
        box(q, RED, 9, 14 + k * 6, 20, 2)
      }
      box(q, RED, 13, 10, 12, 18)
      box(q, '#a02a30', 18, 10, 2, 18)
      box(q, '#701c24', 14, 6, 10, 5)
      box(q, WHITE, 15, 7, 2, 2)
      box(q, WHITE, 21, 7, 2, 2)
    }),
  )

export const arrow = (c, d) =>
  once('ar' + c + d, () =>
    canvas(20, 28, (q) => {
      const Y = (y, h) => (d ? 28 - y - h : y)
      for (let i = 0; i < 10; i++) {
        box(q, INK, 9 - i, Y(i, 3), 2 + i * 2, 3)
      }
      box(q, INK, 5, Y(10, 17), 10, 17)
      for (let i = 0; i < 8; i++) box(q, c, 9 - i, Y(i + 2, 1), 2 + i * 2, 1)
      box(q, c, 7, Y(10, 15), 6, 15)
    }),
  )

export const paneTex = () =>
  once('stopped', () =>
    canvas(104, 92, (q) => {
      box(q, '#eaf8ff', 0, 0, 104, 92)
      box(q, '#8fd2f0', 2, 2, 100, 88)
      for (let y = 0; y < 88; y++) {
        box(q, '#b9e6fa', 2 + clamp(72 - y * 0.5, 0, 99), 2 + y, 14, 1)
        box(q, '#b9e6fa', 2 + clamp(94 - y * 0.5, 0, 99), 2 + y, 4, 1)
      }
      for (let x = 6; x < 98; x++) {
        const v = 46 + 7 * Math.sin(x / 9) + 4 * Math.sin(x / 4)
        box(q, '#b8661c', x, v, 1, 4)
        box(q, x < 46 ? '#1f6fd0' : '#d02a34', x, x < 46 ? v + 4 : v + 4 - (x - 46) * 0.75 + 7 * Math.sin(x / 5), 1, 4)
      }
      q.drawImage(mail('#efe8d0'), 66, 8)
      q.drawImage(spr('run0'), 20, 40)
      q.drawImage(ourLetter(1), 36, 14)
      let a = 2.6
      for (let l = 0; l < 8; l++) {
        let x = 46
        let y = 50
        a = (l / 8) * 6.283 + rand(l)
        for (let n = 0; n < 54; n++) {
          a += (rand(n + l * 70) - 0.5) * 0.5
          x += Math.cos(a)
          y += Math.sin(a)
          if (x > 1 && x < 102 && y > 1 && y < 90) box(q, WHITE, x, y, 1, 1)
        }
      }
    }),
  )

export const abidesGlass = () =>
  once('holo', () =>
    canvas(190, 100, (q) => {
      box(q, '#eaf8ff', 0, 0, 190, 100)
      box(q, '#6fc2f2', 2, 2, 186, 96)
      for (let y = 0; y < 96; y++) {
        box(q, '#a9ddf8', clamp(100 - y * 0.6, 2, 170), 2 + y, 18, 1)
        box(q, '#a9ddf8', clamp(150 - y * 0.6, 2, 180), 2 + y, 6, 1)
      }
      const w = word('ABIDES', WHITE, 48, '#2c74a8')
      q.drawImage(w, (95 - w.width / 2) | 0, 26)
    }),
  )

// The messenger: the side run, and the run seen from behind and in front.
export const runner = (v, st) => spr((v == 'side' ? 'run' : v) + st)

export const ghost = (tex, k, c) =>
  once('gh' + k + c, () =>
    canvas(tex.width, tex.height, (q) => {
      q.drawImage(tex, 0, 0)
      q.globalCompositeOperation = 'source-in'
      box(q, c, 0, 0, tex.width, tex.height)
    }),
  )

export const GHOST_BLUES = ['#d5eeff', '#8fc4ff', '#5a9cff', '#3f7cf0', '#2f5fd6', '#2447b0']

// Holograms: the messenger in one color, with every third line dimmed. Orange is ABIDES, blue is ours, red got a rule
// wrong.
const HOLO_COLORS = {
  b: ['#0c2f86', '#2f6be0', '#7cc0ff', '#e6f5ff'],
  o: ['#6b2c0a', '#d2691e', '#ffa550', '#ffeacb'],
  r: ['#5c0a1a', '#bb2233', '#ff6058', '#ffdcd6'],
}

HOLO_COLORS.g = ['#0c4030', '#2a8a63', '#5fd3a2', '#ddfbec']
HOLO_COLORS.v = ['#2c1060', '#7440c8', '#b98cff', '#efe4ff']
HOLO_COLORS.y = ['#5a4205', '#c08e14', '#f0d040', '#fff6cc']

export const tint = (id, T, c, A = 215, B = 120) =>
  once('tint' + id + c, () =>
    canvas(T.width, T.height, (q) => {
      q.drawImage(T, 0, 0)
      const d = q.getImageData(0, 0, T.width, T.height)
      const a = d.data
      const dark = /^(back|side)/.test(id) ? 25 : 45
      const K = HOLO_COLORS[c].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
      for (let i = 0; i < a.length; i += 4)
        if (a[i + 3] > 20) {
          const l = a[i] * 0.35 + a[i + 1] * 0.5 + a[i + 2] * 0.15
          const k = K[l < dark ? 0 : l < 140 ? 1 : l < 215 ? 2 : 3]
          const y = (i / 4 / T.width) | 0
          a[i] = k[0]
          a[i + 1] = k[1]
          a[i + 2] = k[2]
          a[i + 3] = y % 3 == 2 ? B : A
        }
      q.putImageData(d, 0, 0)
    }),
  )

export const clone = (v, st, c) => tint(v + st, runner(v, st), c)

// One still, held in glass like a frame of film.
const card = (id, c, draw) =>
  once('card' + id + c, () =>
    canvas(46, 68, (q) => {
      const K = HOLO_COLORS[c]
      q.globalAlpha = 0.3
      box(q, K[1], 0, 0, 46, 68)
      q.globalAlpha = 0.34
      for (let y = 0; y < 68; y++) {
        box(q, K[3], clamp(38 - y * 0.5, 1, 45), y, 7, 1)
        box(q, K[3], clamp(50 - y * 0.5, 1, 45), y, 2, 1)
      }
      q.globalAlpha = 1
      draw(q, K)
      for (const [x, y, w, h] of [
        [0, 0, 46, 1], [0, 67, 46, 1], [0, 0, 1, 68], [45, 0, 1, 68],
      ])
        box(q, K[3], x, y, w, h)
      for (const y of [2, 63]) for (let i = 0; i < 7; i++) box(q, K[2], 3 + i * 6, y, 3, 2)
    }),
  )

export const still = (v, st, c, mark) =>
  card(v + st + mark, c, (q) => {
    const T = clone(v, st, c)
    q.drawImage(T, 23 - (T.width >> 1), 62 - T.height)
    if (mark) {
      box(q, c == 'r' ? RED : '#2f9a68', 34, 7, 9, 9)
      for (let k = 0; k < 5; k++)
        if (c == 'r') {
          box(q, WHITE, 36 + k, 9 + k, 1, 1)
          box(q, WHITE, 40 - k, 9 + k, 1, 1)
        } else box(q, WHITE, 36 + k, k < 2 ? 11 + k : 14 - k, 1, 2)
    }
  })

// One pair of runs, and what it answered.
export const reply = (y) =>
  card('reply' + y, y ? 'g' : 'v', (q) => {
    const w = word(y ? 'YES' : 'NO', WHITE, 22)
    q.drawImage(w, 23 - (w.width >> 1), 36)
    q.drawImage(arrow(y ? GREEN : VIOLET, !y), 13, 8)
  })

// The sheet of glass in a gate; f is how far the ring has spread since he went through.
export const gateGlass = (f) =>
  once('sheet' + f, () =>
    canvas(148, 132, (q) => {
      q.globalAlpha = 0.3
      box(q, '#6fc2f2', 0, 0, 148, 132)
      q.globalAlpha = 0.4
      for (let y = 0; y < 132; y++) {
        box(q, '#eaf8ff', clamp(96 - y * 0.6, 0, 148), y, 16, 1)
        box(q, '#eaf8ff', clamp(128 - y * 0.6, 0, 148), y, 4, 1)
      }
      q.globalAlpha = 0.25
      for (let y = 0; y < 132; y += 3) box(q, '#2f69e6', 0, y, 148, 1)
      q.globalAlpha = 1
      for (const [x, y, w, h] of [
        [0, 0, 148, 1],
        [0, 0, 1, 132],
        [147, 0, 1, 132],
      ])
        box(q, '#eaf8ff', x, y, w, h)
      if (f)
        for (const e of [0, 9])
          for (let i = 0; i < 160; i++) {
            const a = (i / 160) * 6.283
            const R1 = f * 11 - e
            if (R1 > 0) box(q, WHITE, 74 + Math.cos(a) * R1, 104 + Math.sin(a) * R1, 2, 2)
          }
    }),
  )

export const filmGlass = () =>
  once('filmglass', () =>
    canvas(36, 62, (q) => {
      q.globalAlpha = 0.16
      box(q, '#6fc2f2', 0, 0, 36, 62)
      q.globalAlpha = 0.3
      for (let y = 0; y < 62; y++) box(q, '#eaf8ff', clamp(30 - y * 0.5, 1, 35), y, 5, 1)
      q.globalAlpha = 0.9
      for (const [x, y, w, h] of [
        [0, 0, 36, 1], [0, 61, 36, 1], [0, 0, 1, 62], [35, 0, 1, 62],
      ])
        box(q, '#bfe4ff', x, y, w, h)
    }),
  )

// Forty runs side by side, each at its own step.
export const farRunner = (v, st, k) =>
  once('far' + v + st + k, () => {
    const T = clone(v, st, 'b')
    const w = T.width
    const h = T.height
    return canvas(w, h, (q) => {
      q.drawImage(T, 0, 0)
      const d = q.getImageData(0, 0, w, h)
      const a = d.data
      const o = Uint8Array.from({ length: w * h }, (_, i) => (a[i * 4 + 3] > 0 ? 1 : 0))
      const D = [4, 20, 66]
      const m = [0, 0.3, 0.55][k]
      for (let i = 0; i < w * h; i++)
        if (o[i]) {
          const x = i % w
          const e = !x || x == w - 1 || i < w || i >= w * (h - 1) || !o[i - 1] || !o[i + 1] || !o[i - w] || !o[i + w]
          for (let c = 0; c < 3; c++) a[i * 4 + c] = e ? D[c] : a[i * 4 + c] * (1 - m) + D[c] * m
          a[i * 4 + 3] = e ? 255 : 235
        }
      q.putImageData(d, 0, 0)
    })
  })

export const fortyRuns = (st, k) =>
  once('forty' + st + k, () =>
    canvas(1400, 54, (q) => {
      for (let i = 0; i < 40; i++)
        q.drawImage(farRunner('side', (st + i * 3 + ((i * i) >> 2)) % 4, k), i * 35, (i * 7) % 3)
    }),
  )

export const maki = (n) => spr('maki-' + n)

// ABIDES as a person. He is drawn twice as fine as the others, so he stands at half their scale: at the
// camera's own distance one pixel of the drawing is one of the picture.
export const abides = (n) => spr('abides-' + n)
export const HIS = 0.5

// Running away from us: one leg up, both down, the other one up.
export const abidesAway = (st) =>
  once('away' + st, () => {
    const T = abides('back0')
    const w = T.width
    const h = T.height
    const [mid, hip] = [41, 74]
    return canvas(w, h, (q) => {
      const low = st % 2 ? 0 : 2
      const leg = (x, l, up) => q.drawImage(T, x, hip, l, h - hip, x, hip + low - up, l, h - hip)
      leg(0, mid, st == 0 ? 11 : 0)
      leg(mid, w - mid, st == 2 ? 11 : 0)
      q.drawImage(T, 0, 0, w, hip + 6, 0, low, w, hip + 6)
    })
  })

// The trade, for both: hand in the pocket, the card held out, an open hand while the cards cross, the new card held,
// back into the pocket.
export const tradePose = (t) =>
  t < 30.35 || t > 33.1 ? 'stand' : t < 30.7 || t > 32.7 ? 'tuck' : t < 31.25 || t > 32.05 ? 'hold' : 'open'
export const spark = (c) => once('sp' + c, () => canvas(1, 1, (q) => box(q, c, 0, 0, 1, 1)))

export const shard = (i, f) =>
  once('sh' + (i % 6) + '_' + (f % 8), () =>
    canvas(18, 18, (q) => {
      const a = (f / 8) * 6.283
      q.beginPath()
      ;[0, 2.2 + rand(i % 6), 4.1].forEach((b, j) => {
        const r = 5 + rand((i % 6) + j) * 4
        q[j ? 'lineTo' : 'moveTo'](9 + Math.cos(a + b) * r, 9 + Math.sin(a + b) * r)
      })
      q.closePath()
      q.fillStyle = '#8fd2f0'
      q.fill()
      q.strokeStyle = WHITE
      q.stroke()
    }),
  )
