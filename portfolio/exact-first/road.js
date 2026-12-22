/* The camera's route. t is film time in seconds, and the tables below say, at a few moments of it, which way the camera
   looks, how high it is and how fast it travels. The places along the road are where it is at the moment they matter. */
import { along, clamp, ease, RAD, wide } from './engine.js'

export const START = -36
// The opening ends and the title begins. The road is measured from here.
export const TITLE = -26
export const END = 182.8
// Film time almost stops here, for so many seconds as they are watched, while the camera goes once around the fight.
export const FIGHT = 136.86
export const FIGHT_END = 137.1
export const FIGHT_SECONDS = 11.4
// ABIDES is frozen into glass and punched through.
export const BREAK_START = 138
export const BREAK_END = BREAK_START + 3.7

// [time, degrees], for a wide window and a tall one.
const YAW_WIDE = [
  [-36, 297], [-32.4, 289], [-31, 275], [-29.2, 258], [-28.2, 226], [-27.4, 202], [-27, 198],
  [-26, 196], [-21.5, 187], [-17, 152], [-12, 106], [-7, 64], [-2, 20], [1.6, -8], [6, -24], [9, -40],
  [14.96, -64], [22.08, -74], [28.85, -90], [37.64, -112], [43.5, -142], [49.98, -252], [55.16, -322],
  [68.74, -338], [82.8, -352], [87.51, -374], [92.8, -396], [97, -414], [103.5, -446], [110.4, -494],
  [117.4, -546], [124, -602], [130.2, -644], [136, -698], [138, -720], [142.8, -742], [148.8, -750],
  [156.4, -758], [165.4, -778], [169.8, -792], [175.8, -812], [182.8, -828],
]

// A tall window shows less to the sides, so there the camera turns to the road ahead earlier.
const TALL = { 55.16: -338, 68.74: -346, 130.2: -658, 136: -703 }
const YAW_TALL = YAW_WIDE.map(([t, y]) => [t, TALL[t] ?? y])
export const yawAt = (t) => along(t, wide ? YAW_WIDE : YAW_TALL)

// [time, height above the road]
export const HEIGHT = [
  [-36, 54], [-32.4, 53], [-31, 48], [-29, 50], [-27.6, 57], [-27, 59],
  [-26, 60], [-20, 66], [-14, 58], [-8, 72], [-2, 62], [5, 72], [9, 54], [14.96, 88], [20.92, 50], [28.85, 84],
  [37.64, 60], [43.5, 72], [47.82, 46], [52.08, 40], [57.7, 56], [68.74, 44], [82.8, 62], [87.51, 84],
  [92.8, 58], [98.5, 74], [106, 56], [114, 72], [121, 54], [128, 68], [134, 52], [138, 46], [142.8, 58],
  [148.8, 92], [156.4, 74], [161.4, 98], [166, 86], [169.8, 72], [174.8, 56], [182.8, 50],
]

// In the opening the camera keeps to the slow runner until the messenger overtakes him, and follows the messenger from
// then on.
export const PLOD = 16
export const DASH = 900
export const CAUGHT = -31.5

// [time, distance a second]
const SPEED = [
  [-36, PLOD], [-31.9, PLOD], [CAUGHT, DASH], [-29.2, DASH], [-27, 0],
  [-26, 0], [-21.6, 0], [-20.3, 50], [-9.5, 54], [-7.6, 72], [-3, 72], [3.4, 60], [4.8, 105], [8.6, 100],
  [10.19, 62], [19.25, 62], [21.4, 110], [28.7, 110], [30.3, 0], [33.6, 0], [34.7, 112], [43.15, 115],
  [43.5, 0], [50.3, 0], [52.08, 120], [82.8, 125], [92.8, 170], [96, 200], [136, 240], [142.3, 150], [145, 185],
  [146.4, 800], [149.8, 800], [151.22, 200], [156.4, 165], [169.8, 165], [173.6, 0], [182.8, 0],
]

// How far along the road the camera is, for every hundredth of a second.
export const DISTANCE = [0]
for (let i = 1; i <= (END - START) * 100; i++) {
  const t = START + i / 100
  let k = 0
  while (k < SPEED.length - 2 && t > SPEED[k + 1][0]) k++
  const [a, x] = SPEED[k]
  const [b, y] = SPEED[k + 1]
  DISTANCE[i] = DISTANCE[i - 1] + (x + (y - x) * clamp((t - a) / (b - a))) / 100
}

const origin = DISTANCE[(TITLE - START) * 100]
DISTANCE.forEach((d, i) => (DISTANCE[i] = d - origin))

// What a table of hundredths of a second says for any moment.
const read = (table, t) => {
  const i = (clamp(t, START, END - 0.01) - START) * 100
  const k = Math.floor(i)
  return table[k] + (table[k + 1] - table[k]) * (i - k)
}
export const roadAt = (t) => read(DISTANCE, t)

// The road of "Then fast" is one lap of a running track. It bends to the right until it has turned all the way round,
// and so the runner comes up behind ABIDES, who has hardly moved since. [time, how much it bends]
const BEND = [
  [93, 0], [95, 1.8], [99.5, 1.8], [104, 0.65], [120, 0.65], [126, 1.45], [133.4, 1.45], [136.4, 0],
]
const bent = (t) => {
  let k = 0
  while (k < BEND.length - 2 && t > BEND[k + 1][0]) k++
  const [a, x] = BEND[k]
  const [b, y] = BEND[k + 1]
  return x + (y - x) * ease(clamp((t - a) / (b - a)))
}

// How far it has turned, for every hundredth of a second, and what makes that one whole turn.
const TURNED = [0]
for (let i = 1; i < DISTANCE.length; i++)
  TURNED[i] = TURNED[i - 1] + bent(START + i / 100) * (DISTANCE[i] - DISTANCE[i - 1])
const LAP = (2 * Math.PI) / TURNED[TURNED.length - 1]

// One divided by the radius of the bend, and the angle turned so far.
export const bendAt = (t) => bent(t) * LAP
export const headingAt = (t) => (t < BEND[BEND.length - 1][0] ? read(TURNED, t) * LAP : 0)

// Where the runner is now, and which places are near enough to draw.
export let here = 0
export const walkTo = (t) => (here = roadAt(t))
export const near = (z, a = 1300) => Math.abs(z - here) < a

export const each = (a, b, st, fn) => {
  for (let i = Math.max(0, Math.ceil((here - 1300 - a) / st)); a + i * st < Math.min(b, here + 1400); i++)
    fn(a + i * st, i)
}

export const PLACE = {
  queue: roadAt(9) - 50,
  portal: roadAt(20.45),
  hall: roadAt(22.08) - 60,
  trade: roadAt(31),
  twin: roadAt(37.64) - 40,
  swap: roadAt(42.1),
  stop: roadAt(45.66),
  rules: roadAt(53.6),
  proof: roadAt(82.8),
  fast: roadAt(92.8),
  glass: roadAt(138) - RAD + 14,
  res: roadAt(141.8),
  bar: roadAt(144.3),
  why: roadAt(155.58),
  win: roadAt(169.8),
  end: roadAt(176.8),
  ask: roadAt(-13.2),
  sign: roadAt(-26) - 150,
}

export const GATE_TIME = [...Array(7)].map((_, i) => 56.6 + i * 4.1)
export const GATE_PLACE = GATE_TIME.map(roadAt)
