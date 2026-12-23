/* The sky, the mountains and the sea, from night to morning. */
import { box, canvasOf, clamp, disc, dots, ease, glow, hash, lerp, mix, rgb } from './kit.js'
import { c, cam, day, H, T, W, WL } from './view.js'

/** Night, dawn or morning, or something between two of them. */
const byDay = (night, dawn, morning) => mix(mix(night, dawn, clamp(day * 2)), morning, clamp(day * 2 - 1))
/** The rest that is never negative: things that leave on one side come back on the other. */
const wrap = (v, size) => ((v % size) + size) % size

// From the top down: night, dawn and morning.
const SKY = [
  ['#040713', '#081230', '#0e2450', '#1c4468', '#2b6478'],
  ['#070b22', '#141a48', '#2f2c68', '#6a4478', '#a85c74'],
  ['#1b2b62', '#4a4a8c', '#a45c8c', '#ee8568', '#ffc87c'],
].map((colors) => colors.map(rgb))
const BANDS = 22
const blend = (a, b, part) => a.map((v, i) => lerp(v, b[i], part))

export let skyPicture // the workshop shows it through its windows
let painted = ''
function paintSky() {
  const light = Math.round(day * 60) / 30
  const now = [W, WL, light].join()
  if (now == painted) return
  painted = now
  const from = Math.min(1, Math.floor(light))
  const colors = SKY[from].map((color, i) => blend(color, SKY[from + 1][i], light - from))
  const bands = Array.from({ length: BANDS + 1 }, (_, i) => {
    const at = (i / BANDS) ** 1.15 * 4
    const color = Math.min(3, Math.floor(at))
    return blend(colors[color], colors[color + 1], at - color)
  })
  skyPicture = canvasOf(W, WL)
  const pen = skyPicture.getContext('2d')
  const image = pen.createImageData(W, WL)
  for (let y = 0; y < WL; y++) {
    const at = (y / WL) * BANDS
    const band = Math.floor(at)
    for (let x = 0; x < W; x++) {
      const [r, g, b] = bands[Math.min(BANDS, band + (at - band > dots(x, y) ? 1 : 0))]
      const o = (y * W + x) * 4
      image.data[o] = r
      image.data[o + 1] = g
      image.data[o + 2] = b
      image.data[o + 3] = 255
    }
  }
  pen.putImageData(image, 0, 0)
}

export function sky() {
  paintSky()
  c.drawImage(skyPicture, 0, 0)
  const dark = clamp(1 - day * 1.5)
  if (!dark) return
  const wide = W * 1.3
  for (let i = 0; i < W * 0.45; i++) {
    const x = wrap(hash(i) * wide - cam * 0.03, wide)
    const y = hash(i + 900) ** 1.4 * WL * 0.72
    const shine = 0.5 + 0.5 * Math.sin(T * (1 + hash(i + 5) * 2) + i)
    c.globalAlpha = dark * (0.3 + 0.7 * shine * hash(i + 77))
    box(x, y, 1, 1, i % 7 ? '#cfe0ff' : '#ffe2b0')
    if (i % 29) continue
    box(x - 1, y, 3, 1, '#ffffff')
    box(x, y - 1, 1, 3, '#ffffff')
  }
  c.globalAlpha = 1
}

export function moon() {
  const strength = clamp(1.25 - day * 1.7)
  if (!strength) return
  const x = W * 0.8 - cam * 0.035
  // In a tall window the text is where the moon would be, so it hangs lower.
  const y = (H > W ? H * 0.4 : 44) + day * 60
  c.globalAlpha = strength
  glow(x, y, 74, '#5f8fd0', 0.55 * (1 - day))
  disc(x, y, 14, '#f4ecd2')
  disc(x - 3, y - 2, 10, '#fff9e6')
  box(x + 4, y + 2, 4, 3, '#dccfae')
  box(x - 6, y + 5, 3, 2, '#e2d6b6')
  box(x + 1, y - 8, 3, 2, '#e6dbbd')
  c.globalAlpha = 1
}

export function sun() {
  if (day < 0.62) return
  const up = ease((day - 0.62) / 0.38)
  const x = W * 0.66
  const y = WL + 18 - up * 94
  glow(x, y, 120, '#ff9a4a', 0.8 * up)
  glow(x, y, 56, '#ffe08a', 0.8 * up)
  disc(x, y, 21, '#ffdf8e')
  disc(x, y, 17, '#fff0bc')
}

// Three rows of mountains. The nearer a row, the more it moves with the camera, and the darker it is.
const ROWS = [
  { follows: 0.06, height: 58, waves: 30, haze: 0.42, seed: 3 },
  { follows: 0.13, height: 36, waves: 24, haze: 0.24, seed: 8, village: true },
  { follows: 0.24, height: 17, waves: 13, haze: 0.1, seed: 21, trees: true },
]
const slope = ({ height, waves, seed }, place) => {
  const a = place * 0.021 + seed
  return height + waves * (Math.sin(a) * 0.5 + Math.sin(a * 2.3 + seed) * 0.3 + Math.abs(Math.sin(a * 4.7)) * 0.25)
}
export function mountains() {
  const horizon = byDay('#1c4468', '#a85c74', '#ffb070')
  for (const row of ROWS) {
    const color = mix('#050a18', horizon, row.haze)
    const rim = mix('#050a18', horizon, row.haze + 0.12)
    const moved = cam * row.follows
    for (let x = 0; x < W; x++) {
      const tree = row.trees && Math.floor(x + moved) % 5 < 3 ? 2 : 0
      const h = slope(row, x + moved) + tree
      box(x, WL - h, 1, h, color)
      box(x, WL - h, 1, 2, rim)
    }
    if (row.village) village(row, moved)
  }
}
function village(row, moved) {
  for (let i = 0; i < 46; i++) {
    const place = i * 41 + hash(i) * 30
    const x = place - moved
    if (x < 0 || x > W) continue
    const y = WL - slope(row, place) * (0.35 + hash(i + 3) * 0.4)
    box(x, y, 2, 2, hash(i + 9) > 0.3 ? '#ffc870' : '#ffe9b8')
    if (day < 0.5) glow(x, y, 5, '#ff9c40', 0.5)
  }
}

export function mist() {
  const color = byDay('#2b6478', '#c0708a', '#ffc890')
  const moved = Math.floor(cam * 0.24)
  c.globalAlpha = 0.3 - day * 0.14
  for (let j = 0; j < 18; j++) {
    const thick = 0.62 * (1 - j / 18) ** 1.4
    for (let x = (j * 7) % 3; x < W; x++) if (dots(x + moved, j) < thick) box(x, WL - 1 - j, 1, 1, color)
  }
  c.globalAlpha = 1
}

let mirror
/** Everything drawn so far, upside down in the water, line by line, with a little sway. */
export function sea(behind) {
  if (mirror?.width != W || mirror.height != H) mirror = canvasOf(W, H)
  const pen = mirror.getContext('2d')
  pen.drawImage(behind, 0, 0)
  pen.drawImage(c.canvas, 0, 0)
  const deep = byDay('#04101f', '#181438', '#4a3560')
  const foam = mix('#6fb6d0', '#ffd9a0', day)
  const depth = H - WL
  box(0, WL, W, depth, deep)
  for (let i = 0; i < depth; i++) {
    const from = Math.max(0, WL - 2 - Math.floor(i * 1.7))
    const sway = Math.round(Math.sin(i * 0.8 + T * 1.7) * (0.6 + i * 0.06) + Math.sin(i * 0.31 - T) * 1.2)
    c.drawImage(mirror, 0, from, W, 1, sway, WL + i, W, 1)
    c.globalAlpha = 0.42 + 0.3 * (i / depth)
    box(0, WL + i, W, 1, deep)
    c.globalAlpha = 1
  }
  const wide = W * 1.4
  for (let i = 0; i < W * 0.5; i++) {
    const bright = Math.sin(T * 1.6 + i * 2.1)
    if (bright <= 0) continue
    const row = Math.floor(hash(i + 40) ** 1.5 * depth)
    const x = wrap(hash(i) * wide - cam * (0.55 + row / depth) + Math.sin(T * 0.6 + i) * 3, wide) - 10
    c.globalAlpha = 0.18 + 0.4 * bright * (1 - (row / depth) * 0.6)
    box(x, WL + row, 2 + row / 5, 1, foam)
  }
  c.globalAlpha = 1
}

/** Posts and ropes close to the camera. They pass faster than everything else, and none is left at the end. */
export function near() {
  const dark = '#04070f'
  for (let i = 0; i < 5; i++) {
    const x = 760 + i * 930 - cam * 1.45
    if (x < -70 || x > W) continue
    for (let q = 0; q < 60; q++) box(x + 9 + q, H - 32 + Math.sin((q / 60) * Math.PI) * 13, 1, 2, dark)
    box(x, H - 40, 9, 40, dark)
    box(x - 2, H - 43, 13, 4, dark)
    box(x + 1, H - 38, 1, 38, '#1b2a48')
  }
}
