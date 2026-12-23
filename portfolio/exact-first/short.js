/* The film in about a minute, for visitors in a hurry. It is the same film with the same camera: it plays the parts
   below, and races through everything in between. */
import { filmTime, realTime } from './clock.js'
import { box, calm, clamp, g, H, rand, W } from './engine.js'
import { GOLD, WHITE } from './palette.js'
import { END, START } from './road.js'

// What to play: from and to in film time, how many seconds it takes, and how long the race to the next part takes.
const PARTS = [
  [START, -21.2, 10.6, 1.2],
  [-1.7, 1.6, 4.6, 1.6],
  [41.2, 47.2, 5.2, 1.5],
  [83.7, 86.6, 4, 0.9],
  [93.1, 96.4, 3.6, 2.2],
  [135.6, 143.4, 17.2, 0],
  [143.4, 150.4, 4.5, 1.3],
  [173, END, 4.5, 0],
]

/* Steps of [seconds, how long, place, how fast at the start, how fast at the end, how much faster in the middle]. The
   places are real seconds of the whole film, so that a part keeps its own slow and fast moments. */
const STEPS = []
let length = 0
PARTS.forEach(([from, to, seconds, race], i) => {
  const [a, b] = [realTime(from), realTime(to)]
  const speed = (b - a) / seconds
  STEPS.push([length, seconds, a, speed, speed, 0])
  length += seconds
  if (!race || calm) return
  const [next, end, time] = PARTS[i + 1]
  const after = (realTime(end) - realTime(next)) / time
  STEPS.push([length, race, b, speed, after, (realTime(next) - b) / race - (speed + after) / 2])
  length += race
})
export const SHORT = length

const stepAt = (s) => {
  let k = STEPS.length - 1
  while (k && s < STEPS[k][0]) k--
  return STEPS[k]
}

// The moment of the film after so many seconds of the short one.
export const shortTime = (s) => {
  const [start, time, place, v0, v1, more] = stepAt(s)
  const p = clamp((s - start) / time)
  const wave = p - Math.sin(p * 2 * Math.PI) / (2 * Math.PI)
  return clamp(filmTime(place + time * (v0 * p + ((v1 - v0) * p * p) / 2 + more * wave)), START, END)
}

// And back.
export const shortSeconds = (t) => {
  let a = 0
  let b = SHORT
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2
    if (shortTime(m) < t) a = m
    else b = m
  }
  return b
}

// How much of a race it is at the moment, from 0 to 1.
export const rush = (s) => {
  const [start, time, , , , more] = stepAt(s)
  return more ? Math.sin(clamp((s - start) / time) * Math.PI) : 0
}

// While it races: streaks of light, and the sign for fast-forward.
// SOUND: a rush of wind, as strong as rush(s).
export function fastForward(s) {
  const a = rush(s)
  if (!a) return
  for (let i = 0; i < 34; i++) {
    const l = W * (0.15 + rand(i, 41) * 0.4)
    const x = W - (((s * (2 + rand(i, 42) * 3) + rand(i, 43)) * W) % (W + l))
    // Most of them above him and below him.
    const y = H * (i % 6 ? (i % 2 ? rand(i, 44) * 0.4 : 0.84 + rand(i, 44) * 0.16) : rand(i, 44))
    g.globalAlpha = a * (0.35 + rand(i, 45) * 0.5)
    const color = [WHITE, '#d5eeff', '#6fb7ff', '#3f86ff'][i % 4]
    box(g, color, Math.round(x), Math.round(y), Math.round(l), i % 3 ? 1 : 2)
  }
  g.globalAlpha = Math.min(1, a * 3)
  for (const [color, edge] of [
    ['#0b0a1a', 2],
    [GOLD, 0],
  ])
    for (const x of [W - 36, W - 23])
      for (let i = 0; i < 10; i++) box(g, color, x + i - edge, 10 + i - edge, 1 + edge * 2, 19 - i * 2 + edge * 2)
  g.globalAlpha = 1
}
