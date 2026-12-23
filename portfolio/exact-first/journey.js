/* The journey of one order through the simulator, in one take. render() draws any moment of it. */
import {
  abides, abidesAway, abidesGlass, bigPocket, column, facade, farRunner, filmGlass, fortyRuns, gateGlass, ghost,
  GHOST_BLUES, hallTex, maki, ourLetter, paneTex, reply, runner, still,
} from './drawings.js'
import {
  aim, along, beginFrame, box, calm, centerX, clamp, DEG, drawItems, ease, flash, g, H, items, RAD, ramp, W, wide,
} from './engine.js'
import { fight, fightDrawings, fightFlash, shot } from './fight.js'
import { gates, gateTex, ruleGates } from './gates.js'
import { glassBreak, glassDrawings, smear } from './glass-break.js'
import { inGlass, messenger } from './messenger.js'
import { opening } from './opening.js'
import { bendAt, BREAK_END, BREAK_START, headingAt, HEIGHT, PLACE, roadAt, walkTo, yawAt } from './road.js'
import { floor, lookCount, skyTex, surroundings } from './scenery.js'
import { answer, contest, exchange, finish, gap, proof, queue, results, street } from './scenes.js'
import { eyeHeight } from './signs.js'
import { speed } from './speed.js'
import { spr } from './sprites.js'

const warmers = [
  ...[0, 1, 2, 3].flatMap((s) => ['side', 'back', 'front'].map((v) => () => runner(v, s))),
  ...[0, 1, 2, 3].map((s) => () => GHOST_BLUES.forEach((c) => ghost(runner('side', s), 'side' + s, c))),
  ...['stand', 'tuck', 'hold', 'open'].flatMap((n) => [() => maki(n), () => spr(n)]),
  ...[0, 1, 2, 3].flatMap((i) => [() => maki('run' + i), () => abides('run' + i), () => abidesAway(i)]),
  ...[0, 1, 2, 3].flatMap((s) =>
    ['o', 'b', 'r'].flatMap((c) => [() => still('side', s, c, 1), () => still('back', s, c, 1)]),
  ),
  () => reply(0),
  () => reply(1),
  ...[0, 1, 2, 3].flatMap((s) => [0, 1, 2].map((k) => () => farRunner('back', s, k))),
  ...[0, 1, 2, 3].flatMap((s) => [0, 1, 2].flatMap((k) => [() => farRunner('side', s, k), () => fortyRuns(s, k)])),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((f) => () => gateGlass(f)),
  filmGlass,
  ...Array.from({ length: lookCount }, (_, i) => () => skyTex(i)),
  ...Array.from({ length: lookCount }, (_, i) => [0, 1, 3, 6].map((b) => () => floor(i, b))).flat(),
  () => [0, 1, 3, 6].forEach((b) => hallTex(0, b)),
  column,
  abidesGlass,
  paneTex,
  ...Array.from({ length: ruleGates }, (_, i) => () => {
    gateTex(i, 0)
    gateTex(i, 1)
  }),
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [0, 1, 3, 6].map((b) => () => facade(i, b))),
  ...fightDrawings,
  ...glassDrawings,
]

let warmed = 0

// Makes the drawings ahead of time, two milliseconds a frame, so that nothing stutters when it first appears.
export function warmUp() {
  for (const w0 = performance.now(); warmed < warmers.length && performance.now() - w0 < 2;) warmers[warmed++]()
  return warmed < warmers.length
}

// The break itself, with our letter held out over it.
function breakThrough(t) {
  const f = glassBreak(t - BREAK_START)
  if (t < BREAK_START + 0.14) inGlass(1, 0.6 * (1 - (t - BREAK_START) / 0.14))
  const s = t - BREAK_START
  const u = Math.min(H / 180, W / 170)
  const q = 1 - Math.pow(1 - ramp(s, 1.06, 1.5), 3)
  const L = ourLetter(1)
  const j = ease(ramp(s, 1.02, 1.4))
  const k = (wide ? 2 : 1.5) + q * (wide ? 1.6 : 0.5) + Math.max(0, s - 1.5) * (wide ? 0.12 : 0.04)
  const x = centerX + u * (wide ? 88 + 12 * q + Math.max(0, s - 1.5) * 4 : 26 + 8 * q)
  const y = H * 0.5 + u * (wide ? -42 + 66 * q : -90 - 4 * q) + (calm ? 0 : Math.sin(t * 3) * 2)
  if (s < 3.45) {
    const z = f[2]
    const px = f[0] + 41 * z
    const py = f[1] + 61 * z
    if (j <= 0)
      g.drawImage(bigPocket(), Math.round(px - 13 * z), Math.round(py - 10 * z), Math.round(26 * z), Math.round(17 * z))
    else {
      const K = 0.7 * z + (k - 0.7 * z) * j
      const X = px + (x - px) * j
      const Y = py + (y - py) * j
      g.drawImage(L, Math.round(X - 18 * K), Math.round(Y - 14 * K), Math.round(36 * K), Math.round(28 * K))
    }
  }
}

// `rush` is how fast the one-minute version races just now, from 0 to 1.
export function render(ctx, w, h, t, rush = 0) {
  beginFrame(ctx, w, h)
  warmUp()
  if (t >= BREAK_START && t < BREAK_END) return breakThrough(t)
  const n = walkTo(t)
  const red = ease(ramp(t, 43.5, 44.26)) * (1 - ease(ramp(t, 50.3, 52.58)))
  const pan = (gap() / 2) * ease(ramp(t, 29, 30.6)) * (1 - ease(ramp(t, 33.3, 35.2)))
  const move = shot(t)
  const yaw = (yawAt(t) + move.yaw + (calm ? 0 : Math.sin(t * 0.8) * 0.9)) * DEG
  const y = along(t, HEIGHT) + move.up + (calm ? 0 : Math.sin(t * 1.1) * 1.3)
  aim(n + pan + move.pan, y, yaw, eyeHeight(t), move.side, bendAt(t))
  surroundings(t, yaw + headingAt(t), red)
  const f = {
    t,
    n,
    red,
    drop: wide ? 0 : clamp(422 - H, 0, 102),
    bw: wide ? Math.max(348, Math.min(W - 40, 408)) : W - 6,
  }
  opening(f)
  street(f)
  queue(f)
  exchange(f)
  contest(f)
  gates(f)
  proof(f)
  const stops = speed(f)
  fight(f)
  results(f)
  answer(f)
  finish(f)
  messenger(f, stops)
  // Then everything behind him goes dark: bright places rushing past would flash.
  if (rush)
    items.push([
      RAD + 7,
      () => {
        g.globalAlpha = 0.6 * Math.min(1, rush * 2)
        box(g, '#05050f', 0, 0, W, H)
        g.globalAlpha = 1
      },
    ])
  drawItems()
  fightFlash(t)
  if (t >= 43.5 && t < 43.88) flash(0.3 * (1 - ramp(t, 43.5, 43.88)))
  if (t > 137.2 && t < BREAK_START && n >= PLACE.glass - 1)
    inGlass(
      clamp((n - PLACE.glass + 1) / (roadAt(BREAK_START) - PLACE.glass + 1), 0, 1),
      0.5 + 0.1 * ramp(t, 137.5, BREAK_START),
    )
  if (t >= BREAK_END && t < BREAK_END + 1.4) smear(t - BREAK_START)
}
