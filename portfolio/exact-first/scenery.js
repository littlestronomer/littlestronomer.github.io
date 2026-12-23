import { blur } from './clock.js'
import {
  along, box, dither, drawSky, ease, floorTex, fog, g, ground, H, horizonY, mix, once, panorama, ramp, rand,
  setFog, W,
} from './engine.js'
import { BLUE, GOLD, ORANGE } from './palette.js'
import { PLACE } from './road.js'

const FLOOR_STARTS = [
  -1e9,
  PLACE.queue,
  PLACE.hall,
  PLACE.twin,
  PLACE.rules - 140,
  PLACE.proof - 150,
  PLACE.fast,
  PLACE.res - 200,
  PLACE.why - 60,
  PLACE.win + 60,
]

const LOOK = [
  [0, 0], [8.6, 1], [21.4, 2], [36.93, 3], [52.08, 4], [81.35, 3], [91.74, 5], [140.4, 6], [154.49, 7],
  [169.2, 8],
]

const FOG = [
  '#2a1f55',
  '#241a2e',
  '#3b3054',
  '#0f1020',
  '#d9c3ae',
  '#081a5c',
  '#c9a58c',
  '#123038',
  '#14133a',
  '#4c101f',
]

const SKIES = [
  () =>
    panorama(['#090920', '#15123c', '#2a1f55', '#5b3a6d', '#b9696f'], {
      stars: 260,
      sun: [0.93, 96, 26, '#ffe7c8', '#e6c4a4'],
      land: ['#3a2a62', '#221a48'],
      lit: '#ffd98a',
    }),
  () =>
    panorama(['#0a0810', '#120d1a', '#241a2e', '#4a2a26', '#a8552a'], { land: ['#33202a', '#1a1220'], lit: ORANGE }),
  () =>
    panorama(['#0b0b24', '#1c1842', '#3b3054', '#6d4f6d', '#c98a78'], {
      stars: 120,
      sun: [0.86, 110, 24, '#ffe7c8', '#e6c4a4'],
      land: ['#4a3560', '#2c2148'],
      lit: '#ffd98a',
    }),
  () =>
    panorama(['#05060f', '#090a18', '#0f1020', '#171a36', '#232a56'], {
      stars: 300,
      land: ['#171a36', '#0d0e1e'],
      hills: 1,
    }),
  () =>
    panorama(['#7f9cb4', '#a9b7bd', '#d9c3ae', '#f0cfa0', '#ffe3b0'], {
      sun: [0.055, 150, 34, '#fff4d6', '#ffe3b0'],
      clouds: ['#f4e6d2', '#e6cdb6'],
      land: ['#a99a9a', '#87797f'],
      hills: 1,
    }),
  () => panorama(['#030b2e', '#05103c', '#081a5c', '#12349a', '#3f86ff'], { land: ['#0f2f8a', '#0a2068'] }),
  () =>
    panorama(['#3d4f7a', '#7d7290', '#c9a58c', '#f0bd84', '#ffdf9e'], {
      sun: [0.94, 140, 30, '#fff0c8', '#ffd28a'],
      clouds: ['#e8c4a4', '#b8929a'],
      land: ['#8f6f70', '#6b5058'],
      hills: 1,
    }),
  () =>
    panorama(['#04141a', '#081f28', '#123038', '#1f4a50', '#3f7f78'], {
      stars: 200,
      land: ['#1a4046', '#0d262c'],
      hills: 1,
    }),
  () =>
    panorama(['#060614', '#0c0b22', '#14133a', '#221f58', '#3a3180'], {
      stars: 420,
      sun: [0.87, 120, 40, '#f3ecd6', '#dccfb4'],
      land: ['#1d1a48', '#100f2c'],
      hills: 1,
    }),
  () => panorama(['#12040a', '#2a0913', '#4c101f', '#8c1f2f', '#e0503f'], { land: ['#4c101f', '#2a0913'], hills: 1 }),
]

const lanes = (q, c) => {
  for (let y = 0; y < 4; y++)
    for (let i = 0; i < 8; i++) {
      box(q, c, 248 - i * 2, y * 32 + i * 2, 3, 3)
      box(q, c, 262 + i * 2, y * 32 + i * 2, 3, 3)
    }
}

const FLOORS = [
  (q) => {
    box(q, '#171431', 0, 0, 512, 128)
    dither(q, '#221d45', 0, 0, 512, 128, 0.3)
    for (let i = 0; i < 60; i++)
      box(
        q,
        i % 3 ? '#2c2656' : '#5b3a5c',
        150 + rand(i) * 212,
        rand(i + 9) * 128,
        2 + rand(i + 4) * 3,
        10 + rand(i + 2) * 30,
      )
    for (const x of [0, 378]) {
      box(q, '#2a2450', x, 0, 134, 128)
      for (let i = 0; i < 4; i++) box(q, '#1b1738', x, i * 32, 134, 2)
    }
    box(q, '#4a4070', 134, 0, 6, 128)
    box(q, '#4a4070', 372, 0, 6, 128)
    box(q, GOLD, 254, 0, 4, 60)
  },
  (q) => {
    box(q, '#15101c', 0, 0, 512, 128)
    for (let i = 0; i < 16; i++) box(q, '#241a2e', i * 32, 0, 2, 128)
    for (let i = 0; i < 4; i++) box(q, '#241a2e', 0, i * 32, 512, 2)
    box(q, '#0c0911', 216, 0, 80, 128)
    box(q, '#6b3d1c', 212, 0, 4, 128)
    box(q, '#6b3d1c', 296, 0, 4, 128)
    lanes(q, ORANGE)
    for (const x of [96, 410]) for (let i = 0; i < 8; i++) box(q, '#a8552a', x, i * 16, 6, 6)
  },
  (q) => {
    // Large tiles: with small ones, too many a second would pass under his feet.
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 8; x++) {
        const k = (x + y) % 2
        box(q, k ? '#e4dccb' : '#6f6759', x * 64, y * 128, 64, 128)
        dither(q, k ? '#cbc2b0' : '#5d5649', x * 64, y * 128, 64, 128, (a, b) => (a + b) * 0.35)
        box(q, k ? '#f6f2e6' : '#7f7768', x * 64, y * 128, 64, 1)
      }
    box(q, '#8f3238', 222, 0, 68, 256)
    dither(q, '#b0454a', 222, 0, 68, 256, 0.4)
    box(q, GOLD, 226, 0, 3, 256)
    box(q, GOLD, 283, 0, 3, 256)
  },
  (q) => {
    box(q, '#0c0d1a', 0, 0, 512, 128)
    for (let i = 0; i < 16; i++) box(q, '#1b1e3a', i * 32, 0, 1, 128)
    for (let i = 0; i < 4; i++) box(q, '#1b1e3a', 0, i * 32, 512, 1)
    box(q, '#3d2616', 196, 0, 48, 128)
    box(q, ORANGE, 196, 0, 2, 128)
    box(q, ORANGE, 242, 0, 2, 128)
    box(q, '#12294f', 268, 0, 48, 128)
    box(q, BLUE, 268, 0, 2, 128)
    box(q, BLUE, 314, 0, 2, 128)
  },
  (q) => {
    box(q, '#c4b198', 0, 0, 512, 256)
    dither(q, '#a8947c', 0, 0, 512, 256, 0.3)
    for (let i = 0; i < 240; i++)
      box(q, i % 2 ? '#d8c6ac' : '#93806a', rand(i) * 512, rand(i + 7) * 256, 3 + rand(i + 3) * 8, 2)
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 3; x++) {
        const k = (x + y) & 1
        box(q, '#8f7f6c', 202 + x * 36, y * 128, 36, 128)
        box(q, k ? '#ece2cd' : '#e2d6bf', 203 + x * 36, y * 128 + 1, 34, 126)
        dither(q, k ? '#e2d6bf' : '#d3c4a8', 203 + x * 36, y * 128 + 65, 34, 62, 0.35)
      }
  },
  (q) => {
    box(q, '#0c0d1a', 0, 0, 512, 128)
    for (let i = 0; i < 16; i++) box(q, '#1b1e3a', i * 32, 0, 1, 128)
    for (let i = 0; i < 4; i++) box(q, '#1b1e3a', 0, i * 32, 512, 1)
    lanes(q, BLUE)
    dither(q, BLUE, 60, 0, 26, 128, 0.35)
    dither(q, BLUE, 426, 0, 26, 128, 0.35)
  },
  (q) => {
    box(q, '#05103c', 0, 0, 512, 128)
    for (let i = 0; i < 150; i++)
      box(
        q,
        ['#0b2272', '#12349a', '#2f6be0', '#6fb7ff'][i % 9 ? i % 3 : 3],
        rand(i) * 512,
        rand(i + 5) * 128,
        1 + rand(i + 2) * 3,
        30 + rand(i + 8) * 90,
      )
    // The lanes of a running track: a long line shows a bend better than short ones.
    for (let i = -3; i < 3; i++) box(q, '#3f7cf0', 279 + i * 48, 0, 3, 128)
  },
  (q) => {
    box(q, '#a88468', 0, 0, 512, 128)
    dither(q, '#8f6f58', 0, 0, 512, 128, 0.35)
    for (let i = 0; i < 90; i++)
      box(
        q,
        i % 2 ? '#c09c7c' : '#7d6050',
        rand(i) * 512,
        rand(i + 7) * 128,
        2 + rand(i + 3) * 4,
        10 + rand(i + 2) * 30,
      )
    box(q, '#6b5058', 206, 0, 100, 128)
    dither(q, '#7d6050', 206, 0, 100, 128, 0.3)
    lanes(q, '#ffd28a')
  },
  (q) => {
    box(q, '#0d262c', 0, 0, 512, 128)
    for (let i = 0; i < 16; i++) box(q, '#1a4046', i * 32, 0, 1, 128)
    for (let i = 0; i < 4; i++) box(q, '#1a4046', 0, i * 32, 512, 1)
  },
  (q) => {
    box(q, '#14132e', 0, 0, 512, 128)
    dither(q, '#1d1a48', 0, 0, 512, 128, 0.3)
    box(q, '#35307e', 196, 0, 120, 128)
    dither(q, '#4a4391', 196, 0, 120, 128, 0.35)
    box(q, GOLD, 196, 0, 3, 128)
    box(q, GOLD, 313, 0, 3, 128)
  },
  (q) => {
    box(q, '#3a0b18', 0, 0, 512, 128)
    for (let i = 0; i < 16; i++) box(q, '#8c1f2f', i * 32, 0, 2, 128)
    for (let i = 0; i < 4; i++) box(q, '#8c1f2f', 0, i * 32, 512, 2)
    dither(q, '#5c1424', 0, 0, 512, 128, 0.35)
  },
]

export const skyTex = (i) => once('sky' + i, SKIES[i])
// The tiles of the exchange and the stones between the gates repeat after 256, the other floors after 128.
const LONG = [2, 4]
// Where there are arrows on the ground, a little blur is enough.
const LITTLE = { 1: 2, 5: 2, 7: 5 }
export const floor = (i, b) =>
  once('fl' + i + 'b' + b, () => floorTex(FLOORS[i], LONG.includes(i) ? 256 : 128, b * (LITTLE[i] ?? 6)))
export const lookCount = SKIES.length
const floors = (b) => once('floors' + b, () => FLOORS.map((_, i) => floor(i, b)))

// The sky, the fog and the ground. red = how far the wrong market has spread after the swap.
export function surroundings(t, yaw, red) {
  let li = LOOK.length - 1
  while (li && t < LOOK[li][0]) li--
  const f = li ? ease(ramp(t, LOOK[li][0], LOOK[li][0] + 1.5)) : 1
  setFog(
    red > 0.5 ? FOG[9] : f < 1 ? mix(FOG[LOOK[li - 1][1]], FOG[LOOK[li][1]], Math.round(f * 8) / 8) : FOG[LOOK[li][1]],
  )
  g.fillStyle = fog
  g.fillRect(0, 0, W, H)
  if (f < 1) drawSky(skyTex(LOOK[li - 1][1]), 1, yaw)
  drawSky(skyTex(LOOK[li][1]), f, yaw)
  drawSky(skyTex(9), red, yaw)
  if (horizonY < H) {
    g.fillStyle = fog
    g.fillRect(0, horizonY, W, H - horizonY)
  }
  ground(
    FLOOR_STARTS,
    floors(blur(t)),
    red > 0
      ? {
          r:
            t < 50.3
              ? along(t, [
                  [43.5, 0],
                  [44.58, 260],
                  [47.82, 800],
                  [50.3, 800],
                ])
              : 800 * (1 - ease(ramp(t, 50.3, 52.84))),
          z: PLACE.stop,
          f: 10,
        }
      : null,
  )
}
