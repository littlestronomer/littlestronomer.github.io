/* The story: where the camera stops, when things happen, and the way of each fish. Moments are counted in stops:
   3 is the third stop after the title, and 3.5 is halfway to the next one. */
import { clamp, ease, lerp } from './kit.js'
import { W } from './view.js'

export const HOUSE = 1470 // the left wall of the lakehouse
export const TABLE = 2330 // the machine that builds the table
export const ANSWER = 3440 // the middle of the chart in the sky

// What the camera looks at, at each stop.
const LOOK_AT = [300, 742, 1040, 1566, 2146, 2363, 2568, 2974, 3446, 3540, 3806]
// A narrow window shows half as much, so there it looks at one thing.
const LOOK_AT_NARROW = [300, 746, 1006, 1552, 2152, 2363, 2572, 2976, 3430, 3506, 3800]
const DAYLIGHT = [0, 0, 0.02, 0.08, 0.16, 0.22, 0.3, 0.52, 0.84, 0.93, 1]
export const LAST = LOOK_AT.length - 1

// The question needs three boxes, and each fish takes one: mortgage rates, house prices and consumer prices.
export const BOXES = [
  { kind: 'rate', light: '#ffcf4a', shelf: 1, place: 1, taken: 2.7, dropped: 4.93 },
  { kind: 'price', light: '#8fe0ea', shelf: 0, place: 4, taken: 2.77, dropped: 5 },
  { kind: 'cpi', light: '#ff6a5a', shelf: 1, place: 5, taken: 2.84, dropped: 5.07 },
]
export const NOTE = { taken: 1.14, gone: 2.72 } // the question
export const TO_DEFLATE = [5.24, 5.66] // the finished table rides to the second machine
export const DEFLATED = [5.72, 6.32] // the balloon loses its air
export const TO_PLOT = [6.1, 6.28] // and the table rides to the third
export const PLOTTED = 6.36 // the chart comes out, rolled up
export const ROLL = { taken: 6.52, sealed: 7.25, opened: 7.56 }
// At the check somebody else's answer goes first, and is sent back.
export const OTHER = { checked: 6.72, rejected: 6.84, gone: 7.14 }
export const DRAWN = [7.54, 7.96] // two fish draw the chart in the sky
export const HINT = 8.55 // the chart says which line moves first
export const COPY = { made: 8.4, handed: 8.8 } // the analyst gets the answer on paper

// The way of each fish: when, how far from what the camera looks at, and how high above the pier.
const WAYS = [
  [
    [0, -60, 70], [0.8, -40, 86], [1, -38, 84], [1.12, -28, 45], [1.35, 0, 92], [2, -26, 122], [2.6, 10, 104],
    [2.82, -18, 70], [3, 48, 70], [4, 84, 98], [4.8, -22, 114], [5.06, -22, 114], [5.5, 6, 100], [6, -62, 82],
    [6.25, -30, 112], [6.6, -24, 100], [7, -74, 98], [7.2, -66, 92], [7.45, 4, 104], [8, 0, 110], [8.5, -20, 110],
    [9, -92, 54], [9.4, -20, 90], [10, -40, 78],
  ],
  [
    [0, 0, 70], [0.8, 0, 96], [1, 2, 94], [1.35, 24, 104], [2, 14, 132], [2.6, 34, 116], [2.88, 12, 96], [3, 78, 92],
    [4, 100, 80], [4.8, 0, 120], [5.13, 0, 120], [5.5, 34, 84], [6, -44, 106], [6.42, -42, 52], [6.52, -40, 40],
    [7, -52, 84], [7.13, -56, 60], [7.2, -47, 38], [7.27, -42, 38], [7.45, 30, 96], [8, 0, 110], [8.5, 10, 96],
    [8.8, -36, 46], [9, -34, 52], [9.4, 20, 100], [10, 4, 94],
  ],
  [
    [0, 60, 70], [0.8, 50, 80], [1, 40, 82], [1.35, 46, 88], [2, 50, 120], [2.6, 58, 104], [2.94, 14, 80], [3, 104, 50],
    [4, 90, 60], [4.8, 22, 114], [5.2, 22, 114], [5.5, 58, 100], [6, 46, 62], [6.6, 0, 84], [7, -92, 80], [7.2, -44, 100],
    [7.45, 54, 84], [8, 34, 44], [8.5, 44, 50], [9, 70, 58], [9.4, 60, 84], [10, 40, 76],
  ],
]

// From stop to stop the camera slows down, but it never stands still.
const along = (stops, moment) => {
  const i = clamp(Math.floor(moment), 0, LAST - 1)
  const part = clamp(moment, 0, LAST) - i
  return lerp(stops[i], stops[i + 1], part - (0.72 * Math.sin(part * Math.PI * 2)) / (Math.PI * 2))
}

export const narrow = () => W < 230
export const daylight = (moment) => along(DAYLIGHT, moment)
/** The left edge of the picture. In a wide window the text needs the left third. */
export const camera = (moment) =>
  narrow() ? along(LOOK_AT_NARROW, moment) - W * 0.5 : along(LOOK_AT, moment) - W * 0.655

/** Where a fish is: its place in the harbour and its height above the pier. */
export const wayOf = (fish, moment) => {
  const way = WAYS[fish]
  let i = 0
  while (i < way.length - 2 && moment > way[i + 1][0]) i++
  const [from, x0, h0] = way[i]
  const [to, x1, h1] = way[i + 1]
  const part = ease((moment - from) / (to - from))
  return [along(LOOK_AT, moment) + lerp(x0, x1, part), lerp(h0, h1, part)]
}
