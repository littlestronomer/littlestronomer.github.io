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

// In the opening the camera keeps to ABIDES until the messenger overtakes him, and follows the messenger from then on.
// ABIDES runs as fast as he can, faster all the time, and it is nothing against the dash of the messenger.
const RUN = 230
const SPRINT = 320
const LEFT = -31.9 // the camera leaves him
export const DASH = 1000
export const CAUGHT = -31.5
// How slow he looks from where the messenger is, later on.
export const PLOD = 16

const OPENING = [[-36, 90], [-35.2, RUN], [LEFT, SPRINT], [CAUGHT, DASH], [-29.2, DASH], [-27, 0], [-21.6, 0]]
// The fight, the glass, and the bar that is drawn to scale.
const FIGHT_TO_BAR = [[136, 240], [142.3, 150], [145, 185], [146.4, 800], [149.8, 800]]

// How fast he runs: [time, distance a second]. He is 62 tall and has to look like he is racing: that is seven times his
// height in a real second, and twelve in "Then fast". Film time is slower than real time where there is much to read,
// so the numbers are higher there. He only stands still for the title, the trade, the swap and the end.
const SPEED = [
  ...OPENING, [-20.2, 760], [-15.6, 760], [-14.2, 540], [-10.2, 540], [-8.4, 760], [-3, 760], [-1.8, 840], [2.2, 840],
  [4, 430], [8.4, 430], [10.2, 630], [14.4, 630], [16, 580], [21, 580], [23, 610], [28.4, 580], [30.3, 0], [33.6, 0],
  [34.8, 510], [36, 560], [37.8, 960], [39.4, 960], [41, 640], [43.15, 640], [43.5, 0], [50.3, 0], [51, 180],
  [52.2, 680], [54, 640], [55.2, 450], [65.2, 410], [67, 530], [82, 510], [83.8, 810], [87, 810], [88.6, 730],
  [92.4, 760], [94.6, 1220], [97, 1220], [110, 1240], [111, 1140], [117, 1140], [118.4, 1290], [129.4, 1290],
  [131, 1190], [133, 1190], [134.4, 640], ...FIGHT_TO_BAR, [151.6, 920], [165, 990], [166.2, 680], [169.8, 680],
  [173.6, 0], [182.8, 0],
]

// At that speed nobody could read a word that stands beside the road. So the words, the price curves and whatever else
// has to be looked at run along with him, and he only gets past them as slowly as this.
const PASSING = [
  ...OPENING, [-20.3, 50], [-9.5, 54], [-7.6, 72], [-3, 72], [3.4, 60], [4.8, 105], [8.6, 100], [10.19, 62],
  [19.25, 62], [21.4, 110], [28.7, 110], [30.3, 0], [33.6, 0], [34.7, 112], [43.15, 115], [43.5, 0], [50.3, 0],
  [52.08, 120], [82.8, 125], [92.8, 170], [96, 200], ...FIGHT_TO_BAR, [151.22, 200], [156.4, 165], [169.8, 165],
  [173.6, 0], [182.8, 0],
]

// How far that brings you, for every hundredth of a second.
const distances = (speed) => {
  const D = [0]
  for (let i = 1; i <= (END - START) * 100; i++) {
    const t = START + i / 100
    let k = 0
    while (k < speed.length - 2 && t > speed[k + 1][0]) k++
    const [a, x] = speed[k]
    const [b, y] = speed[k + 1]
    D[i] = D[i - 1] + (x + (y - x) * clamp((t - a) / (b - a))) / 100
  }
  const origin = D[(TITLE - START) * 100]
  return D.map((d) => d - origin)
}
export const DISTANCE = distances(SPEED)
const PASSED = distances(PASSING)

// What a table of hundredths of a second says for any moment.
const read = (table, t) => {
  const i = (clamp(t, START, END - 0.01) - START) * 100
  const k = Math.floor(i)
  return table[k] + (table[k + 1] - table[k]) * (i - k)
}
export const roadAt = (t) => read(DISTANCE, t)
export const passAt = (t) => read(PASSED, t)
// And where ABIDES is in the opening.
export const abidesAt = (t) => (t < LEFT ? roadAt(t) : roadAt(LEFT) + SPRINT * (t - LEFT))

// The road of "Then fast" is a running track. It bends to the right for four whole laps, and so the runner comes up
// behind ABIDES, who has hardly moved since. [time, how much it bends]
const LAPS = 4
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

// How far it has turned, for every hundredth of a second, and what makes that so many whole turns.
const TURNED = [0]
for (let i = 1; i < DISTANCE.length; i++)
  TURNED[i] = TURNED[i - 1] + bent(START + i / 100) * (DISTANCE[i] - DISTANCE[i - 1])
const TURN = (LAPS * 2 * Math.PI) / TURNED[TURNED.length - 1]

// One divided by the radius of the bend, and the angle turned so far.
export const bendAt = (t) => bent(t) * TURN
export const headingAt = (t) => (t < BEND[BEND.length - 1][0] ? read(TURNED, t) * TURN : 0)

// Where the runner is now, and which places are near enough to draw. What he passes slowly at time ts is now at
// passAt(ts) + ahead.
export let here = 0
export let ahead = 0
export const walkTo = (t) => {
  here = roadAt(t)
  ahead = here - passAt(t)
  return here
}
export const near = (z, a = 1300) => Math.abs(z - here) < a

// Seconds pass between one gate and the next, and from so far away you would not see it. So a landmark is drawn nearer
// than it is, the more so the further it is away. For the last 300 it stands where it stands.
export const landmark = (z) => {
  const far = z - here - 300
  return far > 0 ? here + 300 + 200 * Math.log(1 + far / 200) : z
}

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
