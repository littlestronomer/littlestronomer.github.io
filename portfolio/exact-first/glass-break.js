/* The break: ABIDES is frozen into a sheet of glass and punched through, seen from the far side.
   The staging and the beats follow a clip the page is a nod to; every drawing here is our own. */
import { calm, centerX, clamp, ease, g, H, once, ramp, rand, W, wide } from './engine.js'
import { spr } from './sprites.js'

// In seconds. The scene starts at "behind"; what came before it belonged to an earlier cut.
// SOUND: the punch at thrust, the first cracks at crack, and the loudest moment of the film at burst.
const BEAT = { behind: 2.3, wind: 2.42, wind2: 2.72, thrust: 2.92, crack: 3.18, burst: 3.36, smear: 5.9 }
let unit, centerY

const measure = () => {
  unit = Math.min(H / 180, W / 170)
  centerY = H * (wide ? 0.5 : 0.62)
}

// An ordinary canvas: these are drawn many times and never read back, so they may live on the graphics card.
const made = (name, w, h, draw) =>
  once(name, () => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d'))
    return c
  })

// A tapered stroke, one pixel at a time.
function stroke(q, [x0, y0, r0, x1, y1, r1], grow, c) {
  q.fillStyle = c
  const m = Math.max(r0, r1) + grow
  const dx = x1 - x0
  const dy = y1 - y0
  const L = dx * dx + dy * dy
  for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++)
    for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
      const k = L ? clamp(((x - x0) * dx + (y - y0) * dy) / L) : 0
      if (Math.hypot(x - x0 - dx * k, y - y0 - dy * k) <= r0 + (r1 - r0) * k + grow) q.fillRect(x, y, 1, 1)
    }
}

// Where the knuckles are in the two drawings of the hit, and how large the figure is drawn.
const KNUCKLES = [
  [17.2, 38.4],
  [16.8, 40.6],
]

const FIGURE = 1.58

function pixelLine(x0, y0, x1, y1, c, w = 1) {
  g.fillStyle = c
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1
  if (n > 4000) return
  for (let i = 0; i <= n; i++)
    g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), w, w)
}

const face = (pt, c, a) => {
  g.globalAlpha = a
  g.fillStyle = c
  g.beginPath()
  pt.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p)))
  g.fill()
  g.globalAlpha = 1
}

// Big letters, with every pixel fully on or off.
const bigWord = (txt, size, col) =>
  made('big' + txt + size + col, 1, 1, (q) => {
    const font = `${size}px 'Abides Pixel',monospace`
    q.font = font
    q.canvas.width = Math.ceil(q.measureText(txt).width) + 2
    q.canvas.height = Math.ceil(size * 1.1)
    q.font = font
    q.fillStyle = col
    q.fillText(txt, 1, size * 0.86)
    const d = q.getImageData(0, 0, q.canvas.width, q.canvas.height)
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0
    q.putImageData(d, 0, 0)
  })

// One word in the middle of the picture, made smaller if the window is too narrow for it.
function lyric(q, txt, y, size, a = 1, shadow = null, dx = 0) {
  let z = Math.round(unit * size)
  let w = bigWord(txt, z, '#ffffff')
  const m = W * 0.9
  if (w.width > m) {
    z = Math.floor((z * m) / w.width)
    w = bigWord(txt, z, '#ffffff')
  }
  const x = Math.round(centerX + dx - w.width / 2)
  const Y0 = Math.round(centerY + y * unit - z * 0.55)
  q.globalAlpha = a
  if (shadow) {
    const s = bigWord(txt, z, shadow)
    for (const [i, j] of [
      [2, 2], [2, 0], [-1, 0], [0, -1], [0, 2],
    ])
      q.drawImage(s, x + i, Y0 + j)
  }
  q.drawImage(w, x, Y0)
  q.globalAlpha = 1
}

// The sheet of dark glass with the old name on it, as large as the picture. It is drawn once for each size of window.
let glass

function sheet() {
  if (glass && glass.width == W && glass.height == H) return glass
  glass = document.createElement('canvas')
  glass.width = W
  glass.height = H
  const q = glass.getContext('2d')
  q.globalAlpha = 0.72
  q.fillStyle = '#0a0d12'
  q.fillRect(0, 0, W, H)
  q.globalAlpha = 0.1
  q.fillStyle = '#ffffff'
  for (let y = 0; y < H; y++) {
    q.fillRect(Math.round(W * 0.08 + (H - y) * 0.6), y, Math.round(W * 0.07), 1)
    q.fillRect(Math.round(W * 0.6 + (H - y) * 0.6), y, Math.round(W * 0.03), 1)
  }
  lyric(q, 'ABIDES', 46, 40)
  return glass
}

const RINGS = [0, 0.07, 0.17, 0.32, 0.54, 0.9, 1.5]

const node = (i, j, s, L, N) => {
  const a = (((i % N) + (rand((i % N) + j * 17, s) - 0.5) * 0.7) / N) * 6.283
  const r = RINGS[j] * L * (1 + (rand((i % N) * 3 + j * 29, s) - 0.5) * 0.5)
  return [Math.cos(a) * r, Math.sin(a) * r]
}

// The glass, cut into N slices of shards that fly apart from (ix, iy); p is seconds since the hit.
function cut(img, ix, iy, p) {
  const s = 5
  const life = 1.5
  const N = 11
  if (p > life) return
  const L = Math.hypot(W, H) * 0.62
  const d = (1 - Math.exp(-p * 7)) * 0.5 + p * 0.2
  const fade = 1 - ease(ramp(p, life * 0.6, life))
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < N; i++) {
      const q = [node(i, j, s, L, N), node(i, j + 1, s, L, N), node(i + 1, j + 1, s, L, N)]
      if (j && rand(i + j * 5, s) > 0.45) q.push(node(i + 1, j, s, L, N))
      const mx = q.reduce((a, b) => a + b[0], 0) / q.length
      const my = q.reduce((a, b) => a + b[1], 0) / q.length
      const r = rand(i * 5 + j * 11, s)
      const far = 1 + d * (0.7 + r * 2.3)
      const z = (1 + d * r * 1.5) * (0.94 - d * 0.3)
      const rot = (rand(i + j * 13, s) - 0.5) * d * 5
      const sq0 = Math.cos(rand(i * 7 + j, s) * d * 4)
      const sq = Math.abs(sq0) < 0.08 ? 0.08 : sq0
      const x = ix + mx * far
      const y = iy + my * far + p * p * H * 0.012
      if (x < -W * 0.4 || x > W * 1.4 || y < -H * 0.4 || y > H * 1.4) continue
      const co = Math.cos(rot)
      const si = Math.sin(rot)
      const pt = q.map(([a, b]) => {
        a = (a - mx) * z * sq
        b = (b - my) * z
        return [x + a * co - b * si, y + a * si + b * co]
      })
      g.save()
      g.globalAlpha = fade
      g.beginPath()
      pt.forEach((a, k) => (k ? g.lineTo(...a) : g.moveTo(...a)))
      g.closePath()
      g.clip()
      g.translate(x, y)
      g.rotate(rot)
      g.scale(z * sq, z)
      g.translate(-ix - mx, -iy - my)
      g.drawImage(img, 0, 0)
      g.restore()
      g.globalAlpha = fade
      const t = unit * 2.2 * (0.4 + r)
      pt.forEach((a, k) => {
        const e = pt[(k + 1) % pt.length]
        if (k % 2 == 0) pixelLine(a[0] + t, a[1] + t * 0.6, e[0] + t, e[1] + t * 0.6, '#9fb9c9')
        pixelLine(...a, ...e, (k + i) % 4 == 3 ? '#bfe0f4' : '#ffffff')
      })
      g.globalAlpha = 1
    }
  for (let i = 0; i < 90; i++) {
    const a = rand(i, s + 3) * 6.283
    const r = L * (0.05 + rand(i + 9, s)) * (0.25 + d * 1.8)
    const w = i % 6 ? 1 : 2 + rand(i) * 3
    g.globalAlpha = fade
    g.fillStyle = i % 4 ? '#dcebf4' : '#ffffff'
    g.fillRect(Math.round(ix + Math.cos(a) * r), Math.round(iy + Math.sin(a) * r), w, w * 0.7 + 0.5)
  }
  g.globalAlpha = 1
}

// Dark slivers with bright edges, already everywhere, still drifting out.
function slivers(ix, iy, p) {
  const L = Math.hypot(W, H) * 0.56
  const d = 1 - Math.exp(-p * 9)
  const sl = p * 0.075
  for (let i = 0; i < 175; i++) {
    const a = i * 2.39996 + rand(i) * 0.5
    const r = L * (0.16 + 0.95 * Math.sqrt((i + 0.5) / 175)) * (0.5 + 0.5 * d + sl * (1 + rand(i + 5)))
    const x = ix + Math.cos(a) * r * 1.08
    const y = iy + Math.sin(a) * r * 0.86
    const near = 0.5 + r / L
    const l = unit * (5 + rand(i + 11) * 13) * near
    const w = unit * (2.4 + rand(i + 21) * 4.6) * near
    const rot = a * (i % 3 ? 1 : 0.3) + rand(i + 31) * 1.6 + p * (rand(i + 41) - 0.5) * 1.1
    const co = Math.cos(rot)
    const si = Math.sin(rot)
    const q = [
      [-l, -w * (0.4 + rand(i + 51) * 0.6)],
      [l * (0.5 + rand(i + 61) * 0.5), -w],
      [l, w * 0.7 * rand(i + 71)],
      [-l * (0.4 + rand(i + 81) * 0.6), w],
    ].map(([A, B]) => [x + A * co - B * si, y + A * si + B * co])
    if (x < -l * 2 || x > W + l * 2 || y < -l * 2 || y > H + l * 2) continue
    face(q, i % 5 ? '#0d1014' : '#2a2220', 0.86)
    if (i % 7 == 0) face([q[0], q[1], [x, y]], '#8d7763', 0.5)
    const e = i % 4 ? '#b9cbd6' : '#ffffff'
    const t = 1 + rand(i) * unit * 1.4
    q.forEach((A, k) => {
      const E = q[(k + 1) % 4]
      pixelLine(...A, ...E, k == 1 ? '#6f8796' : e)
      if (k == 3) pixelLine(A[0] + t, A[1] + t, E[0] + t, E[1] + t, '#5f7685')
    })
  }
  for (let i = 0; i < 60; i++) {
    const a = rand(i + 2) * 6.283
    const r = L * (0.2 + rand(i + 3)) * (0.5 + 0.5 * d + sl * 2)
    g.fillStyle = i % 3 ? '#8ea4b2' : '#ffffff'
    g.fillRect(Math.round(ix + Math.cos(a) * r), Math.round(iy + Math.sin(a) * r), 1, 1)
  }
}

// Light bursting through a tangle of roots.
const roots = () =>
  made('roots', 360, 210, (q) => {
    q.fillStyle = '#0c0907'
    q.fillRect(0, 0, 360, 210)
    for (let i = 0; i < 30; i++) {
      let x = rand(i) * 360
      let y = rand(i + 7) * 210
      let a = rand(i + 3) * 6.283
      let r = 3 + rand(i + 4) * 8
      const pts = []
      for (let k = 0; k < 9; k++) {
        const X1 = x + Math.cos(a) * 20
        const Y1 = y + Math.sin(a) * 16
        pts.push([x, y, r, X1, Y1, (r *= 0.93)])
        x = X1
        y = Y1
        a += (rand(i * 9 + k) - 0.5) * 1.3
      }
      pts.forEach((s) => stroke(q, s, 1.4, '#080605'))
      pts.forEach((s) => stroke(q, s, 0, i % 3 ? '#5e4029' : '#46301f'))
      pts.forEach((s) =>
        stroke(
          q,
          [s[0] - 1, s[1] - s[2] * 0.4, s[2] * 0.3, s[3] - 1, s[4] - s[5] * 0.4, s[5] * 0.3],
          0,
          i % 3 ? '#7d5838' : '#5e4029',
        ),
      )
    }
  })

const BEAMS = [
  [-1.98, 0.13], [-0.56, 0.12], [0.27, 0.15], [2.86, 0.17], [2.5, 0.08], [-0.2, 0.05], [1.95, 0.05],
]

function beams(x, y, r0, k = 1) {
  const L = Math.hypot(W, H)
  ;[
    ['#4a4746', 1.5],
    ['#a9a6a6', 1.15],
    ['#f4f2f0', 0.75],
  ].forEach(([c, w]) =>
    BEAMS.forEach(([a, s]) => {
      g.fillStyle = c
      const q = r0 * (1.2 - w * 0.2)
      g.beginPath()
      g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
      for (const m of [-1, 1]) g.lineTo(x + Math.cos(a + m * s * w * k) * L, y + Math.sin(a + m * s * w * k) * L)
      g.fill()
    }),
  )
}

// The crack is electric: it forks out from his knuckles.
function lightning(x, y, p) {
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * 6.283 + rand(i, 4) * 0.4
    let X1 = x + Math.cos(a) * unit * 12
    let Y1 = y + Math.sin(a) * unit * 10
    let n = Math.floor((5 + rand(i, 5) * 6) * p)
    for (let k = 0; k < n; k++) {
      const l = unit * (5 + rand(k + i * 7, 6) * 8)
      const A = a + (rand(k * 3 + i, 8) - 0.5) * 1.5
      const X2 = X1 + Math.cos(A) * l
      const Y2 = Y1 + Math.sin(A) * l
      pixelLine(X1 - 1, Y1 - 1, X2 - 1, Y2 - 1, '#4f8fd0', 3)
      pixelLine(X1, Y1, X2, Y2, '#ffffff', k < 3 ? 2 : 1)
      if (k % 2) {
        const B = A + (rand(k + i) - 0.5) * 2.4
        pixelLine(X2, Y2, X2 + Math.cos(B) * l, Y2 + Math.sin(B) * l, '#bfe0f4')
      }
      X1 = X2
      Y1 = Y2
    }
  }
}

const fill = (c) => {
  g.fillStyle = c
  g.fillRect(0, 0, W, H)
}

// The punch, seen from the other side of the glass. Returns where the puncher stands, for the letter in the pocket.
function punch(b) {
  const f = b < BEAT.wind ? 0 : b < BEAT.wind2 ? 1 : b < BEAT.thrust ? 2 : b < BEAT.burst ? 3 : 4
  const hit = f > 2
  const dark = f == 4
  const hp = ramp(b, BEAT.thrust, BEAT.thrust + 0.1)
  const shake = b > BEAT.crack && b < BEAT.burst + 0.2 && !calm ? (rand(Math.floor(b * 24)) - 0.5) * 6 : 0
  const zoom =
    (1.14 + 0.04 * ramp(b, BEAT.behind, BEAT.crack) + 0.05 * hp + 0.12 * ease(ramp(b, BEAT.burst, BEAT.smear))) * unit
  const left = Math.round(centerX - shake * zoom)
  const top = Math.round(centerY - shake * 0.5 * zoom)
  const X = (x) => left + x * zoom
  const Y = (y) => top + y * zoom
  fill('#050506')
  // where he stands in each drawing: a step back to load the arm, then all of it forward
  const back = ease(ramp(b, BEAT.wind, BEAT.wind2))
  const [dx, dy, k] =
    f == 0
      ? [2, 0, 1]
      : f == 1
        ? [4 + 5 * back, 1, 0.98 - 0.05 * back]
        : f == 2
          ? [4, 0, 1]
          : f == 3
            ? [-2 * hp, (wide ? 15 : 4) * hp, 1 + 0.1 * Math.sin(hp * 3.14) + 0.06 * hp]
            : [-2, wide ? 17 : 5, 1.08]
  const x0 = 8 + dx - 30.5 * FIGURE * k
  const y0 = 62 + dy - 90 * FIGURE * k
  const at = (c) =>
    g.drawImage(
      c,
      Math.round(X(x0)),
      Math.round(Y(y0)),
      Math.round(c.width * FIGURE * k * zoom),
      Math.round(c.height * FIGURE * k * zoom),
    )
  const kn = KNUCKLES[dark ? 1 : 0]
  const FX = X(x0 + kn[0] * FIGURE * k)
  const FY = Y(y0 + kn[1] * FIGURE * k)
  if (!dark) {
    const r = roots()
    const k = zoom * 1.08
    const m = Math.max(1, W / (360 * k), H / (210 * k))
    g.drawImage(
      r,
      Math.round(centerX - 180 * k * m + shake),
      Math.round(H / 2 - 105 * k * m),
      Math.round(360 * k * m),
      Math.round(210 * k * m),
    )
    beams(centerX, centerY - unit * 4, unit * (hit ? 30 : 46), hit ? 1.15 : 0.9)
  }
  const p = b - BEAT.burst
  if (dark) slivers(FX, FY, p)
  at(spr('punch' + f))
  if (dark) {
    cut(sheet(), FX, FY, p)
    if (p > 0.1) at(spr('punch-head', false))
  }
  if (hit) {
    const z =
      (0.85 + 0.33 * hp + 0.42 * Math.sin(hp * 3.14)) *
      (1 + 24 * Math.pow(ramp(b, BEAT.smear - 0.4, BEAT.smear + 0.15), 3)) *
      FIGURE *
      k *
      zoom
    const c = spr('punch-fist' + (dark ? 1 : 0), false)
    if (hp < 1)
      for (const [d, a] of [
        [14, 0.2],
        [7, 0.35],
      ]) {
        g.globalAlpha = a
        g.drawImage(
          c,
          Math.round(FX + d * unit * 0.5 - kn[0] * z),
          Math.round(FY + d * unit - kn[1] * z),
          Math.round(61 * z),
          Math.round(93 * z),
        )
      }
    g.globalAlpha = 1
    g.drawImage(c, Math.round(FX - kn[0] * z), Math.round(FY - kn[1] * z), Math.round(61 * z), Math.round(93 * z))
  }
  if (b < BEAT.burst && hit) lyric(g, 'ABIDES', 46, 40, 0.8)
  if (b >= BEAT.crack && !dark) {
    lightning(FX, FY, 0.45 + 0.55 * ramp(b, BEAT.crack, BEAT.burst))
    for (let i = 0; i < 12; i++) {
      const a = rand(i + 60) * 6.283
      const r = unit * (24 + rand(i) * 46) * (0.5 + ramp(b, BEAT.crack, BEAT.burst))
      face(
        [
          [0, 0],
          [5, 2],
          [2, 5],
        ].map(([A, B]) => [FX + Math.cos(a) * r + A * unit * 0.8, FY + Math.sin(a) * r + B * unit * 0.8]),
        '#0a0a0e',
        1,
      )
    }
  }
  if (b < BEAT.wind + 0.12) {
    const o = 1 - ease(ramp(b, BEAT.behind, BEAT.wind + 0.1))
    g.globalAlpha = o
    fill('#58b8f2')
    g.globalAlpha = 1
  }
  if (b >= BEAT.burst && b < BEAT.burst + 0.08) {
    g.globalAlpha = 0.6 * (1 - ramp(b, BEAT.burst, BEAT.burst + 0.08))
    fill('#d8ecf8')
    g.globalAlpha = 1
  }
  return [X(x0), Y(y0), FIGURE * k * zoom]
}

// The camera whips after what is left: slabs of light and shadow with torn edges. They cross the whole picture many
// times a second, so they are all about as dark as each other: anything brighter would flash.
export function smear(seconds) {
  measure()
  const b = seconds + BEAT.behind
  const p = ramp(b, BEAT.smear + 0.05, BEAT.smear + 1.25)
  if (p <= 0 || p >= 1) return
  const open = ease(ramp(p, 0.55, 1))
  const rush = (1 - Math.pow(1 - p, 2.2)) * W * 3.4
  const SH = ['#8c7566', '#7a6660', '#8f7867', '#6c5a5c', '#877065', '#695a5c', '#8d7667', '#746160']
  for (let y = 0; y < H; y++) {
    const edge = rand(y >> 1, 3) * W * 0.07
    const cutx = W * (1 - open * 1.5) + (y / H - 0.5) * W * 0.5 + edge
    if (cutx <= 0) continue
    const m = Math.round(Math.min(W, cutx))
    g.fillStyle = '#826d63'
    g.fillRect(0, y, m, 1)
    for (let k = 0; k < 13; k++) {
      const w = W * (0.22 + rand(k + 3) * 0.4)
      const a = k * W * 0.36 - rush + y * (k % 2 ? -1.15 : 0.9) + (k % 3 ? rand((y >> 1) + k * 50, 4) * W * 0.09 : 0)
      const x0 = Math.max(0, Math.round(a))
      const x1 = Math.min(m, Math.round(a + w))
      if (x1 > x0) {
        g.fillStyle = SH[k % 8]
        g.fillRect(x0, y, x1 - x0, 1)
      }
    }
  }
  const n = [1, 40, 170, 420, 760, 1100, 1400, 1620, 1780, 1860, 1900][Math.min(10, Math.floor(p * 13))]
  const m = wide ? open : 0
  lyric(
    g,
    n.toLocaleString('en-US') + 'x',
    wide ? -4 - 2 * m : -4 - 80 * open,
    wide ? 54 - 4 * m : 54 - 14 * open,
    1,
    open > 0.2 ? '#4a3c2d' : null,
    unit * 34 * m,
  )
}

// The scene at a moment, in seconds since it began.
export function glassBreak(seconds) {
  measure()
  const figure = punch(seconds + BEAT.behind)
  smear(seconds)
  return figure
}

// The slow drawings, to be made before the scene starts.
export const glassDrawings = [
  roots,
  () => {
    measure()
    sheet()
  },
  ...[0, 1, 2, 3, 4].map((i) => () => spr('punch' + i)),
  () => ['punch-fist0', 'punch-fist1', 'punch-head'].forEach((n) => spr(n, false)),
]
