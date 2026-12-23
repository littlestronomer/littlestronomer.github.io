/* When everything happens. The film has its own time, t, from START to END, and the camera is planned in it. On the page
   that time runs slower or faster, so that each caption stays long enough to be read. */
import { calm, clamp } from './engine.js'
import { DISTANCE, END, FIGHT, FIGHT_END, FIGHT_SECONDS, roadAt, START, TITLE } from './road.js'

// The captions are in index.html, each with the film times it is shown between.
export const captions = [...document.querySelectorAll('#captions section')].map((el) => ({
  el,
  from: Number(el.dataset.from),
  to: Number(el.dataset.to ?? END + 60), // the last one stays
}))
const letters = (el) => (el ? el.textContent.trim().replace(/\s+/g, ' ').length : 0)

// How fast film time runs, at a few moments, no two of them the same: 17 letters a second, and the small technical line
// counts half.
const PACE = [
  [TITLE, 0.8],
  [137.8, 1],
  [143, 1],
  [172.4, 0.8],
  [END, 0.8],
]

for (const { el, from, to } of captions) {
  if (to > END || (from >= FIGHT && to <= FIGHT_END)) continue
  const count =
    letters(el.querySelector('h1, h2')) + letters(el.querySelector('p')) + letters(el.querySelector('.detail')) / 2
  const v = clamp((to - from) / Math.max(3, count / 17 + 0.8), 0.42, 1.5)
  PACE.push([from + 0.4, v], [to - 0.4, v])
}

const follow = (keys) => {
  keys.sort((a, b) => a[0] - b[0])
  return (t) => {
    let i = 0
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++
    const [a, x] = keys[i]
    const [b, y] = keys[i + 1]
    return x + (y - x) * clamp((t - a) / (b - a))
  }
}

// The legs run at this pace. The film itself almost stops for the fight.
const running = follow([...PACE])
const slow = (FIGHT_END - FIGHT) / FIGHT_SECONDS
export const pace = follow([
  ...PACE,
  [FIGHT - 0.12, running(FIGHT - 0.12)],
  [FIGHT, slow],
  [FIGHT_END, slow],
  [FIGHT_END + 0.12, 1],
])

// Real seconds since the start, for every fiftieth of a second of film.
const REAL = [0]
for (let i = 1; i <= (END - START) * 50; i++) REAL[i] = REAL[i - 1] + 0.02 / pace(START + i * 0.02)
export const LENGTH = REAL[REAL.length - 1]

export const realTime = (t) => {
  const i = clamp((t - START) * 50, 0, REAL.length - 1)
  const k = Math.min(REAL.length - 2, Math.floor(i))
  return REAL[k] + (REAL[k + 1] - REAL[k]) * (i - k)
}

export const filmTime = (s) => {
  let a = 0
  let b = REAL.length - 1
  while (b - a > 1) {
    const m = (a + b) >> 1
    if (REAL[m] > s) b = m
    else a = m
  }
  return START + (a + clamp((s - REAL[a]) / (REAL[b] - REAL[a]))) * 0.02
}

// How many steps have been run by film time t: legs move with the ground, but never faster than 14 steps a second.
const STEPS = [0]
for (let i = 1; i <= (END - START) * 100; i++) {
  const v = (DISTANCE[i] - DISTANCE[i - 1]) * 100
  const s = running(START + i / 100)
  STEPS[i] = STEPS[i - 1] + (v < 2 ? 0 : Math.min(14, 4 + (v * s) / 18)) / 100 / s
}

// Whole rounds of four steps come before the title.
const before = STEPS[(TITLE - START) * 100]
STEPS.forEach((s, i) => (STEPS[i] = s + 4 * Math.ceil(before / 4) - before + 1e-9))

export const steps = (t) => STEPS[Math.floor((clamp(t, START, END - 0.01) - START) * 100)]

// How much the scenery blurs as it rushes past, from 0 to 6, while he stays sharp. It makes him look fast, and it is
// needed: lit windows, tiles and frames that come by sharp, many a second, flash.
export const blur = (t) => {
  const v = (roadAt(t + 0.05) - roadAt(t - 0.05)) / (realTime(t + 0.05) - realTime(t - 0.05) || 1)
  return v < 70 ? 0 : v < 150 ? 1 : v < 300 ? 3 : 6
}

/* What tells the story moves as you scroll. What only fills the scene lives by itself, such as the crowd at the end: it
   asks here how many seconds it has been alive. They go on while you stand still, and never backwards. */
let lived = 0
let asked = false
export const alive = () => {
  asked = !calm
  return lived
}
export const live = (seconds) => {
  if (!calm) lived += seconds
}
// Whether anyone has asked since the last time this was called: if so, the picture has to be drawn again.
export const anyoneAlive = () => {
  const yes = asked
  asked = false
  return yes
}
