/* ABIDES throws one punch, and time almost stops. Ours is everywhere at once, is done, and fixes his hair while the hits
   land. In here s is in seconds as they are watched, from 0 to FIGHT_SECONDS. */
import {
  abides, abidesAway, abidesGlass, bigPocket, filmGlass, ghost, GHOST_BLUES, HIS, pocket, runner, tag, tint,
} from './drawings.js'
import {
  along, box, calm, cam, canvas, clamp, cosYaw, DEG, ease, F, flash, once, onRoad, poly, RAD, ramp, rand, sinYaw, stand,
  toCamera, W, wall, wide, word,
} from './engine.js'
import { BLUE, GOLD, INK, ORANGE, WHITE } from './palette.js'
import { bendAt, BREAK_START, FIGHT, FIGHT_END, FIGHT_SECONDS, PLACE, PLOD, roadAt, yawAt } from './road.js'
import { hud } from './signs.js'
import { spr } from './sprites.js'

const seconds = (t) => ((t - FIGHT) / (FIGHT_END - FIGHT)) * FIGHT_SECONDS
const filmAt = (s) => FIGHT + (s / FIGHT_SECONDS) * (FIGHT_END - FIGHT)
export const fighting = (t) => t >= FIGHT && t < FIGHT_END

// SOUND: a light blow at HIT and every EVERY after it, nine in all. They are felt from LAND on, every AGAIN: those are
// the heavy ones. At FLY ABIDES is thrown, and at FROZEN the glass closes around it.
const HIT = 1.1 // the first blow
const EVERY = 0.24
// Where he stands for each blow, in degrees around ABIDES. The order keeps him clear of the camera as it goes around,
// and none is between ABIDES and the camera of later on.
const PLACES = [58, -86, 0, -29, -58, 115, -115, 86, 29]
const BLOWS = PLACES.length
const DONE = HIT + BLOWS * EVERY
const LAND = 5.2 // the first blow is felt, and then the others
const AGAIN = 0.44
const FLY = 9.2 // ABIDES is thrown into the glass
const FROZEN = FLY + 0.42
const K = 0.56 // our large figures, as tall as the others

// Where ABIDES stands, and where it ends up in the glass.
const HERE = roadAt(FIGHT) + 30
const BESIDE = -30
const inside = () => (wide ? -64 : -32)

// [seconds, degrees]: once around both of them.
const ROUND = [
  [0, 0], [0.6, 6], [1.2, 40], [3.2, 268], [4, 334], [4.8, 345], [9, 356], [10.6, 359.6], [FIGHT_SECONDS, 360],
]

// What the fight adds to the camera: degrees, height, and how far along the road and beside it the camera looks.
export const shot = (t) => {
  if (!fighting(t)) return { yaw: 0, up: 0, pan: 0, side: 0 }
  const s = seconds(t)
  const w = ease(ramp(s, 0, 1.2)) * (1 - ease(ramp(s, 9.8, FIGHT_SECONDS)))
  const low = ease(ramp(s, 2.6, 4.6)) * (1 - ease(ramp(s, 9.6, 11.2)))
  // From higher up while it goes around, so that the ring of stills is seen as one.
  const high = ease(ramp(s, 0.7, 1.7)) * (1 - ease(ramp(s, 2.7, 4.3)))
  const middle = ease(ramp(s, 0.4, 1.4)) * (1 - ease(ramp(s, 3, 4.2)))
  return {
    yaw: calm ? 0 : -along(s, ROUND),
    up: 48 * high - 14 * low,
    pan: (HERE - roadAt(t)) * w,
    side: BESIDE * middle,
  }
}

// The point of the road that is so far to the right of the middle, and so deep, for the camera of second s.
const spotFor = (s, right, deep) => {
  const t = filmAt(s)
  const { yaw, pan, side } = shot(t)
  const a = (yawAt(t) + yaw) * DEG
  return [
    side - RAD * Math.sin(a) + right * Math.cos(a) + deep * Math.sin(a),
    roadAt(t) + pan - RAD * Math.cos(a) - right * Math.sin(a) + deep * Math.cos(a),
  ]
}

// Which side of someone we see who looks along the road, or against it.
const viewOf = (against) => {
  const d = (((Math.atan2(-sinYaw, cosYaw) / DEG + (against ? 180 : 0)) % 360) + 360) % 360
  return d < 36 || d > 324 ? 'back' : d < 144 ? 'right' : d < 216 ? 'front' : 'left'
}

const blue = (id, T) => tint(id, T, 'b', 225, 170)

const star = (c) =>
  once('star' + c, () =>
    canvas(17, 17, (q) => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283
        for (let r = 2; r < (i % 2 ? 6 : 9); r++) box(q, r > 4 ? c : WHITE, 8 + Math.cos(a) * r, 8 + Math.sin(a) * r, 1, 1)
      }
      box(q, WHITE, 6, 6, 5, 5)
    }),
  )

// Both runs as bars, true to scale, with the clock between them. In a narrow window the numbers go under the names.
function bars(ms) {
  const gap = W > 300 ? 52 : 40
  const w = Math.round(clamp((W - 12 - gap) / 2, 60, 160))
  return once(['bars', w, ms].join(), () =>
    canvas(w * 2 + gap, 56, (q) => {
      const part = [ms / 60000, ms / 32]
      const done = [(part[0] * 100).toFixed(2) + '%', Math.round(part[1] * 100) + '%']
      ;[ORANGE, BLUE].forEach((c, i) => {
        const x = i * (w + gap)
        const light = i ? '#a9d6ff' : '#ffc894'
        box(q, WHITE, x, 0, w, 14)
        box(q, INK, x + 1, 1, w - 2, 12)
        const l = Math.max(1, Math.round((w - 6) * part[i]))
        box(q, c, x + 3, 3, l, 8)
        box(q, light, x + 3, 3, l, 2)
        const D = tag(done[i], WHITE)
        q.drawImage(tag(i ? (w > 155 ? 'FLASH-ABIDES' : 'OURS') : 'ABIDES', light), x, 16)
        q.drawImage(D, w > 110 ? x + w - D.width : x, w > 110 ? 16 : 32)
      })
      const clock = word(String(ms), GOLD, 24)
      q.drawImage(clock, Math.round(w + gap / 2 - clock.width / 2), -5)
      const unit = tag('ms', GOLD)
      q.drawImage(unit, Math.round(w + gap / 2 - unit.width / 2), 17)
    }),
  )
}

const blow = (i) => {
  if (i < 0) return { x: 0, z: HERE - 24, y: 0 }
  const a = PLACES[i] * DEG
  const r = 47 + rand(i, 21) * 8
  return { x: BESIDE + Math.sin(a) * r, z: HERE + Math.cos(a) * r, y: i % 3 == 1 ? 12 + rand(i, 22) * 10 : 0 }
}

// He looks at ABIDES, so which side of him we see depends on where the camera is.
const striker = (i) => {
  const { x, z } = blow(i)
  const [right, deep] = toCamera(x, z)
  const [r0, d0] = toCamera(BESIDE, HERE)
  const across = r0 - right
  if (Math.abs(across) < 16 && deep > d0) return { id: 'punch3', T: spr('punch3'), k: K }
  if (Math.abs(across) < 16) return { id: 'back1', T: runner('back', 1), k: 1 }
  const id = i % 2 ? 'run3' : 'hold'
  return { id, T: spr(id), k: 1, flip: across < 0 }
}

const shadow = (x, z, w, a) =>
  a > 0 &&
  poly(
    [
      [-1, 0], [-0.6, 0.45], [0.6, 0.45], [1, 0], [0.6, -0.45], [-0.6, -0.45],
    ].map(([i, j]) => [x + (cosYaw * i + sinYaw * j) * w, 0.3, z + (cosYaw * j - sinYaw * i) * w]),
    '#000000',
    { a: 0.35 * a, nofog: 1, key: toCamera(x, z)[1] + 8 },
  )

// His punch is on its way, very slowly: he comes closer, and stays at the same place in the picture. In a narrow window
// he also makes room.
const standing = (s) => {
  const closer = 36 * ease(ramp(s, 3.6, FLY))
  return [BESIDE * (1 - closer / RAD) - (wide ? 0 : closer / 7), HERE - closer]
}

// He is still on his first lap when we come round behind him, and turns around when he hears us.
const TURNS = 136.3
function ahead(t, n) {
  const z = HERE - PLOD * (TURNS - t)
  // In a narrow window he runs further to the right, or he would be out of the picture.
  const lane = BESIDE + (wide ? 0 : 62 * (1 - ease(ramp(t, 135, TURNS))))
  const [x, b] = onRoad(lane, z)
  const d = toCamera(x, b)[1]
  // From where we see him, and which way he runs there.
  const from = ((z - n) * bendAt(t) - Math.atan2(x - cam.x, b - cam.z)) / DEG
  const st = Math.floor(t * 7) % 4
  const side = Math.abs(from) > 40
  // The board hangs there too. He is drawn over it, with his name at his feet, always as large.
  const key = Math.min(d, RAD + 58)
  stand(side ? abides('run' + st) : abidesAway(st), x, 0, b, HIS, {
    flip: side && from < 0,
    a: ramp(t, 132.6, 133.2),
    key,
  })
  const T = tag('ABIDES', '#ffc894')
  const k = d / F
  stand(T, x, -(T.height + 1) * k, b, k, { key, a: ramp(t, 133, 133.6) * (1 - ramp(t, 135.7, 136)) })
}

function opponent(s, t) {
  const gone = ease(ramp(s, FLY, FROZEN))
  const [x0, z0] = standing(s)
  const z = z0 + (PLACE.glass - 2 - z0) * gone
  const felt = Math.floor((s - LAND) / AGAIN)
  const hurt = s > LAND && s < FLY && felt < BLOWS && (s - LAND) % AGAIN < 0.24
  const x = x0 + (inside() - x0) * gone + (hurt && !calm ? (felt % 2 ? 2 : -2) : 0)
  const v = viewOf(true)
  const up = Math.sin(gone * 3.1416) * 16 + 12 * gone
  const early = s < 3
  const pose =
    gone > 0
      ? 'thrown'
      : hurt
        ? 'hit'
        : v == 'back'
          ? early ? 'back0' : 'back1'
          : v != 'front'
            ? early ? 'side0' : 'side1'
            : s < 1 ? 'guard' : s < 5.7 ? 'wind' : s < 7.3 ? 'half' : 'punch'
  shadow(x, z, 15, 1 - gone)
  stand(abides(pose), x, up, z, HIS, { a: 1 - 0.3 * ramp(s, FROZEN, FROZEN + 0.7), flip: v == 'left' })
  // Its name, until the bars say it.
  const named = ramp(t, TURNS, TURNS + 0.2) * (1 - ramp(s, 0.5, 0.9))
  if (named > 0) stand(tag('ABIDES', '#ffc894'), x, 60, z, 0.8, { a: named })
}

function blows(s) {
  for (let i = 0; i < BLOWS; i++) {
    const at = HIT + i * EVERY
    const lands = LAND + i * AGAIN
    if (s < at) break
    const B = blow(i)
    const S = striker(i)
    const now = s < at + EVERY
    const left = 1 - ramp(s, lands - 0.12, lands)
    if (left > 0) {
      // While it happens he is there himself; then a blue still of him stays in the air.
      const d = toCamera(B.x, B.z)[1]
      const clear = left * ramp(d, 72, 100) // not right in front of the lens
      if (now) stand(S.T, B.x, B.y, B.z, S.k, { flip: S.flip })
      else {
        stand(blue(S.id, S.T), B.x, B.y, B.z, S.k, { flip: S.flip, a: clear })
        stand(filmGlass(), B.x, B.y - 3, B.z, 1, { a: 0.6 * clear, key: d - 0.1 })
      }
    }
    // A blow is seen when it is struck, and felt much later.
    for (const [from, big] of [
      [at, 0.8],
      [lands, 1.7],
    ]) {
      const p = (s - from) / 0.2
      if (p <= 0 || p >= 1) continue
      const [r, d] = toCamera(...standing(s))
      const x = (rand(i, 31) - 0.5) * 20 + r
      stand(
        star(i % 2 ? GOLD : '#9fd0ff'),
        cam.x + cosYaw * x + sinYaw * d,
        14 + rand(i, 32) * 26,
        cam.z - sinYaw * x + cosYaw * d,
        big * (0.6 + ease(p) * 0.7),
        { a: p < 0.7 ? 1 : 0.5, key: d - 5 },
      )
    }
  }
  // Light between one place and the next.
  for (let i = 0; i < BLOWS; i++) {
    const at = HIT + i * EVERY
    const a = ramp(s, at - 0.04, at) * (1 - ramp(s, at + 0.05, at + 0.4))
    if (a <= 0) continue
    const A = blow(i - 1)
    const B = blow(i)
    for (const y of [10, 22, 33])
      poly(
        [
          [A.x, A.y + y, A.z],
          [B.x, B.y + y, B.z],
          [B.x, B.y + y + 2.4, B.z],
          [A.x, A.y + y + 0.4, A.z],
        ],
        ['#6fb7ff', '#d5eeff', '#3f86ff'][(i + y) % 3],
        { a, nofog: 1 },
      )
  }
}

// In front of the camera with his back to it all.
function hair(s, n) {
  const [x0, z0] = spotFor(Math.min(s, 5.4), wide ? 24 : 12, wide ? 68 : 74)
  const last = blow(BLOWS - 1)
  const come = ease(ramp(s, DONE, DONE + 0.4))
  const go = ease(ramp(s, 9.7, 11))
  if (s < DONE) return
  const x = (last.x + (x0 - last.x) * come) * (1 - go)
  const z = (last.z + (z0 - last.z) * come) * (1 - go) + n * go
  const at = (dx, dz = 0) => [x + cosYaw * dx + sinYaw * dz, z - sinYaw * dx + cosYaw * dz]
  if (come < 1 && !calm)
    for (let i = 5; i; i--) {
      const c = ease(ramp(s - i * 0.045, DONE, DONE + 0.4))
      stand(
        ghost(runner('front', 1), 'front1', GHOST_BLUES[i - 1]),
        last.x + (x0 - last.x) * c,
        0,
        last.z + (z0 - last.z) * c,
        1,
        { a: 0.7 - i * 0.11 },
      )
    }
  if (go > 0.12) {
    const st = calm ? 1 : Math.floor(s * 9) % 4
    stand(runner('back', st), x, st % 2 && !calm ? 2 : 0, z, 1)
    const [px, pz] = at(7, -1)
    stand(pocket(1), px, 9, pz, 1)
    return
  }
  // The hand comes up, goes through the hair, and lets it fall.
  const H = [
    [4.4, 'punch0'], [5, 'hair0'], [5.8, 'hair1'], [6.8, 'hair2'], [8.1, 'hair3'], [8.7, 'hair4'],
  ]
  const pose = come < 1 ? 'punch0' : (H.find(([end]) => s < end)?.[1] ?? 'punch0')
  shadow(x, z, 15, 1)
  const breath = calm ? 0 : Math.sin(s * 2.2) * 0.35
  stand(spr(pose), x, breath, z, K)
  const [px, pz] = at(7, -1)
  stand(bigPocket(), px, 12 + breath, pz, 0.36)
}

// ABIDES freezes, and the glass grows around it.
function freeze(s) {
  const p = ease(ramp(s, FROZEN, FROZEN + 0.7))
  if (p <= 0) return
  const w = 16 + 174 * p
  const x = inside() * (1 - p)
  wall(x - w, PLACE.glass, x + w, PLACE.glass, 8 * (1 - p), 64 + 136 * p, abidesGlass())
}

export function fight({ t, n }) {
  if (t < 126 || t >= BREAK_START) return
  const s = seconds(t)
  if (t < TURNS) return ahead(t, n)
  opponent(s, t)
  if (!fighting(t)) return
  if (s < HIT) {
    // He runs up.
    const st = Math.floor(s * 8) % 4
    const v = viewOf(false)
    const z = n + (HERE - 24 - n) * ease(ramp(s, 0, 1))
    stand(runner(v == 'back' || v == 'front' ? v : 'side', st), 0, 0, z, 1, { flip: v == 'left' })
    if (v == 'back') stand(pocket(1), cosYaw * 7, 9, z - sinYaw * 7 - 1, 1)
  }
  blows(s)
  hair(s, n)
  freeze(s)
  const ms = Math.round(32 * clamp((s - HIT) / (DONE - HIT)))
  const a = ramp(s, 0.5, 0.9) * (1 - ramp(s, FLY, FLY + 0.4))
  hud(bars(ms), '', wide ? 12 : 16, 56, a)
}

// Drawn over everything.
export const fightFlash = (t) => {
  const s = seconds(t)
  if (!calm && s > FROZEN && s < FROZEN + 0.25) flash(0.5 * (1 - ramp(s, FROZEN, FROZEN + 0.25)))
}

export const fightDrawings = [
  ...['guard', 'wind', 'half', 'punch', 'hit', 'thrown', 'side0', 'side1', 'back0', 'back1'].map((n) => () =>
    abides(n),
  ),
  ...['punch3', 'run3', 'hold'].map((n) => () => blue(n, spr(n))),
  () => blue('back1', runner('back', 1)),
  ...[0, 1, 2, 3, 4].map((i) => () => spr('hair' + i)),
  () => star(GOLD),
]
