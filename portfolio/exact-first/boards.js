/* Boards: diagrams that ride along behind the runner, one drawing pixel to one screen pixel. Each is turned to face the
   camera as it is at time ts. */
import { mail, tag } from './drawings.js'
import {
  box, cam, canvas, clamp, cosYaw, DEG, ease, horizonY, once, RAD, ramp, rand, sinYaw, W, wall, wide, word,
} from './engine.js'
import { BLUE, GOLD, GREEN, INK, RED, WHITE } from './palette.js'
import { here, yawAt } from './road.js'

export const turn = (t, ts) => {
  const a = yawAt(ts) + (yawAt(t) - yawAt(ts)) * 0.5
  return { sn: Math.sin(a * DEG), cs: Math.cos(a * DEG) }
}

export function board(t, id, a, b, ts, w, h, top, draw) {
  if (t < a || t > b) return null
  const S = wide ? Math.min(1, (W - 30) / w) : 1
  const e = 1 - ease(ramp(t, a, a + 0.8))
  const l = ease(ramp(t, b - 0.7, b))
  const p = turn(t, ts)
  const side = Math.abs(sinYaw) > 0.5
  const y1 = cam.y + horizonY - top + (side ? 0 : (e + l) * 230)
  const x = sinYaw * 130
  const z = here + cosYaw * 130 + (side ? (e - l) * 620 : 0)
  const c = once('board' + id + w, () => canvas(w, h, () => {}))
  const q = c.getContext('2d')
  q.clearRect(0, 0, w, h)
  q.fillStyle = 'rgba(4,10,44,.8)'
  q.fillRect(0, 0, w, h)
  box(q, '#2f69e6', 0, 0, w, 1)
  box(q, '#2f69e6', 0, h - 1, w, 1)
  q.save()
  q.translate(6, 3)
  draw(q, t - a, w - 12, h - 6)
  q.restore()
  wall(
    x - (p.cs * S * w) / 2,
    z + (p.sn * S * w) / 2,
    x + (p.cs * S * w) / 2,
    z - (p.sn * S * w) / 2,
    y1 - h * S,
    y1,
    c,
    { key: RAD + 60 },
  )
  return (u, v, k) => ({
    x: x + p.cs * S * (u + 6 - w / 2),
    y: y1 - (v + 3) * S,
    z: z - p.sn * S * (u + 6 - w / 2),
    k: k * S,
  })
}

const line = (q, x0, y0, x1, y1, c, gap = 1) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
  for (let i = 0; i <= n; i += gap)
    box(
      q,
      c,
      Math.round(x0 + ((x1 - x0) * i) / n),
      Math.round(y0 + ((y1 - y0) * i) / n),
      gap > 1 ? 2 : 1,
      gap > 1 ? 2 : 1,
    )
}

export const print = (q, txt, c, x, y, al = 0) => {
  const T = tag(txt, c)
  q.drawImage(T, Math.round(x - T.width * al), Math.round(y))
  return T.width
}

// The 4-ary heap: a node, its four children, sixteen below. The new key climbs from the last place to the root, then
// leaves; the smallest of four moves up.
const heapPlace = (w, l, i) => [
  Math.round((w * (i + 0.5)) / 4 ** l),
  [wide ? 12 : 20, wide ? 50 : 66, wide ? 90 : 112][l],
]

const HEAP_BEATS = [1, 1.7, 2.1, 2.6, 3, 3.5, 4.3, 5.1, 5.2, 5.6, 5.7, 6.1]

const heapNode = (q, x, y, c, small) =>
  small
    ? (box(q, INK, x - 5, y - 5, 10, 9), box(q, c, x - 4, y - 4, 8, 7), box(q, '#c9484a', x - 1, y - 1, 2, 2))
    : q.drawImage(mail(c), x - 12, y - 9)
export function heapDraw(q, u, w, h) {
  const big = wide
  const g2 = u > 4.3 && u < 5.7
  q.drawImage(
    once('edges' + w, () =>
      canvas(w, h, (e) => {
        for (let l = 0; l < 2; l++)
          for (let i = 0; i < 4 ** l; i++)
            for (let k = 0; k < 4; k++) {
              const a = heapPlace(w, l, i)
              const b = heapPlace(w, l + 1, i * 4 + k)
              line(e, a[0], a[1] + 8, b[0], b[1] - 6, '#4f86e8')
            }
      }),
    ),
    0,
    0,
  )
  const lerp = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]
  const P = (l, i) => heapPlace(w, l, i)
  const s1 = ease(ramp(u, HEAP_BEATS[2], HEAP_BEATS[3]))
  const s2 = ease(ramp(u, HEAP_BEATS[4], HEAP_BEATS[5]))
  const p1 = ease(ramp(u, HEAP_BEATS[8], HEAP_BEATS[9]))
  const p2 = ease(ramp(u, HEAP_BEATS[10], HEAP_BEATS[11]))
  for (let i = 0; i < 16; i++) {
    const a = P(2, i)
    if (i < 9) heapNode(q, ...a, '#d5eeff', !big)
    else if (i > 9 || u < HEAP_BEATS[2] || u > HEAP_BEATS[10]) {
      for (const [x, y, W2, H2] of big
        ? [
            [-11, -8, 22, 1],
            [-11, 7, 22, 1],
            [-11, -8, 1, 16],
            [10, -8, 1, 16],
          ]
        : [
            [-4, -4, 8, 1],
            [-4, 3, 8, 1],
            [-4, -4, 1, 8],
            [3, -4, 1, 8],
          ])
        box(q, '#2f5fd0', a[0] + x, a[1] + y, W2, H2)
    }
  }
  const num = (v, at, c = WHITE) => big && print(q, v, c, at[0] + 15, at[1] - 10)
  ;[
    [0, '534'],
    [1, '529'],
    [3, '560'],
  ].forEach(([i, v]) => {
    const a = P(1, i)
    heapNode(q, ...a, '#d5eeff')
    num(v, a)
  })
  let A = lerp(P(1, 2), P(2, 9), s1)
  if (p2 > 0) A = lerp(P(2, 9), P(1, 2), p2)
  let B = lerp(P(0, 0), P(1, 2), s2)
  if (p1 > 0) B = lerp(P(1, 2), P(0, 0), p1)
  heapNode(q, ...A, '#d5eeff', !big && A[1] > P(1, 0)[1] + 20)
  if (s1 == 0 || p2 == 1) num('540', A)
  heapNode(q, ...B, g2 ? '#8fe0b8' : '#d5eeff')
  if (s2 == 0 || s2 == 1) num('521', B, g2 ? '#8fe0b8' : WHITE)
  if (g2) {
    const a = P(1, 0)
    const b = P(1, 3)
    const y = a[1]
    for (const Y of [y - 13, y + 12]) line(q, a[0] - 17, Y, b[0] + (big ? 50 : 17), Y, '#8fe0b8')
    for (const X of [a[0] - 17, b[0] + (big ? 50 : 17)]) line(q, X, y - 13, X, y + 12, '#8fe0b8')
  }
  if (big) {
    const roomy = w > 390
    if (roomy) print(q, '4 CHILDREN', GOLD, 4, 2)
    print(q, g2 ? 'MIN OF 4, NO BRANCH' : '5 LEVELS, NOT 9', g2 ? '#8fe0b8' : GOLD, roomy ? w - 4 : 2, 2, roomy ? 1 : 0)
  } else print(q, g2 ? 'MIN OF 4, NO BRANCH' : '5 LEVELS, NOT 9', g2 ? '#8fe0b8' : GOLD, w / 2, -3, 0.5)
}

export const heapAt = (u, w) => {
  const L = heapPlace(w, 2, 9)
  const M1 = heapPlace(w, 1, 2)
  const R0 = heapPlace(w, 0, 0)
  const a = ease(ramp(u, HEAP_BEATS[2], HEAP_BEATS[3]))
  const b = ease(ramp(u, HEAP_BEATS[4], HEAP_BEATS[5]))
  const z = wide ? 0.7 : 0.34 + 0.36 * a
  return [L[0] + (M1[0] - L[0]) * a + (R0[0] - M1[0]) * b, L[1] + (M1[1] - L[1]) * a + (R0[1] - M1[1]) * b, z]
}

// The two output files. The finished rows of each go into a ring of four groups; whenever a group is full, another thread
// packs it and adds it to the file while the run goes on. groups says how many are full by now, and the gold row is our
// order.
function fileLane(q, name, x, y, w, c, groups, ours) {
  const full = Math.floor(groups)
  const part = groups - full
  const top = y + 17
  const file = x + 122
  const room = Math.floor((w - 122 - 3) / 8)
  const written = Math.max(0, part > 0.6 ? full : full - 1)
  const first = Math.max(0, written - room + 1)
  print(q, name, c, x, y)
  print(q, 'FILE', WHITE, file, y)
  box(q, '#3f7cf0', file - 2, top - 1, w - 120, 31)
  box(q, '#081a5c', file - 1, top, w - 122, 29)
  for (let i = first; i < written; i++) {
    box(q, c, file + (i - first) * 8, top + 1, 7, 27)
    if (i == ours) box(q, GOLD, file + (i - first) * 8, top + 12, 7, 5)
  }
  for (let slot = 0; slot < 4; slot++) {
    const left = x + slot * 27
    box(q, '#3f7cf0', left, top - 1, 25, 31)
    box(q, '#0b2272', left + 1, top, 23, 29)
    const group = full - ((((full - slot) % 4) + 4) % 4)
    if (group == full)
      for (let row = 0; row < part * 9; row++)
        box(q, group == ours && row == 4 ? GOLD : c, left + 3, top + 1 + row * 3, 19, 2)
  }
  // The group that was filled last packs itself, then travels to the end of the file.
  if (full > 0 && part <= 0.6) {
    const packed = ease(ramp(part, 0, 0.25))
    const from = x + ((full - 1) % 4) * 27 + 9 - 6 * (1 - packed)
    const left = Math.round(from + (file + (written - first) * 8 - from) * ease(ramp(part, 0.2, 0.6)))
    const size = Math.round(19 - 12 * packed)
    if (packed == 1) box(q, c, left, top + 1, size, 27)
    for (let row = 0; row < 9; row++)
      box(q, full - 1 == ours && row == 4 ? GOLD : c, left, top + 1 + row * 3, size, 2)
  }
}

// In milliseconds, from switches.json in docs/exact-first: the simulation loop alone, the whole program when it writes
// the files at the end, and the whole program when it writes them along the way.
const RUN = 29.6
const WRITE_LAST = 46.7
const WRITE_ALONG = 31.2

function race(q, x, y, w, ms) {
  const k = w / WRITE_LAST
  const bar = (name, c, left, top, from, to) => {
    const size = Math.round((clamp(ms, from, to) - from) * k)
    if (size > 0) box(q, c, left + Math.round(from * k), top, size, 13)
    if (size > 40) q.drawImage(word(name, INK, 16, c), left + Math.round(from * k) + 3, top - 1)
  }
  print(q, 'WRITE LAST', WHITE, x, y)
  bar('RUN', BLUE, x, y + 17, 0, RUN)
  bar('WRITE', '#d5eeff', x, y + 17, RUN, WRITE_LAST)
  print(q, 'ALONG THE WAY', GOLD, x, y + 42)
  bar('RUN', BLUE, x, y + 59, 0, RUN)
  bar('WRITE', '#d5eeff', x, y + 73, 0, WRITE_ALONG)
  if (ms > WRITE_LAST) print(q, '1.5x', GOLD, x + w, y + 63, 1)
}

export function writeDraw(q, u, w) {
  const groups = Math.max(0, u - 0.6) / 0.5
  const half = wide ? Math.round(w * 0.54) : w
  // 1.42 million messages for every 1.17 million events
  fileLane(q, 'EVENTS', 0, 1, half, '#d5eeff', groups, 2)
  fileLane(q, 'MESSAGES', 0, 52, half, '#6fb7ff', groups * 1.21, -1)
  if (wide) race(q, half + 16, 8, w - half - 18, (u - 0.9) * 18)
  else race(q, 0, 112, w - 2, (u - 0.9) * 18)
}

// The book: price levels in a sorted array, the best at the back, each a list of orders in the order they came.
export function bookDraw(q, u, w, h) {
  const n = wide ? 8 : 4
  const cw = Math.floor((w - 8) / (2 * n + 1))
  const base = h - 22
  const go = ramp(u, 3, 3.5)
  const gone = u > 4.1
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < n; i++) {
      const x = s ? w / 2 + cw * 0.5 + i * cw : w / 2 - cw * 1.5 - i * cw
      const k = Math.min(8, 2 + Math.floor(rand(i + s * 20, 3) * 3) + i)
      const c = s ? ['#ff9a90', '#d2564f'] : ['#9af0c4', '#4fc38a']
      for (let j = 0; j < k; j++) {
        const hit = !s && i == (n > 4 ? 4 : 2) && j == 2
        if (hit && gone && u < 9) continue
        const J = !s && i == (n > 4 ? 4 : 2) && j > 2 && gone ? j - ease(ramp(u, 4.1, 4.5)) : j
        const y = Math.round(base - 8 - J * 9)
        box(q, INK, x + 1, y - 1, cw - 3, 8)
        box(q, hit && go > 0 ? WHITE : c[i ? 1 : 0], x + 2, y, cw - 5, 6)
        box(q, INK, x + 4, y + 2, 2, 2)
      }
      box(q, '#4f86e8', x + 1, base + 1, cw - 3, 1)
    }
  print(q, 'best price = last', GOLD, w / 2, base + 3, 0.5)
  if (n > 4) {
    print(q, 'BIDS', GREEN, 4, base + 3)
    print(q, 'ASKS', RED, w - 4, base + 3, 1)
  }
  if (go > 0 && u < 5) {
    const x = w / 2 - cw * 1.5 - (n > 4 ? 4 : 2) * cw + cw / 2
    const X = w / 2
    const T = 'CANCEL #1042: 1 LOOKUP'
    print(q, T, WHITE, X, 0, 0.5)
    if (!gone) {
      line(q, X - 60, 20, x, 20, WHITE, 4)
      line(q, x, 20, x, base - 30, WHITE, 4)
    }
  }
}
