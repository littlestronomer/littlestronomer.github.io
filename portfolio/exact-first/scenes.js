/* The places on the road, in the order you pass them. */
import { alive, blur, realTime, steps } from './clock.js'
import {
  arrow, bug, chartTex, chip, column, facade, farRunner, fortyRuns, hallTex, lamp, mail, maki, ourLetter,
  paneTex, reply, shard, spark, still, tag, tint, tradePose, trader,
} from './drawings.js'
import {
  block, box, calm, cam, canvas, clamp, cosYaw, DEG, dither, ease, F, horizonY, once, poly, RAD, ramp, rand,
  ribbon, sinYaw, stand, toCamera, wall, wide, word,
} from './engine.js'
import { BLUE, GOLD, GREEN, INK, ORANGE, RED, VIOLET, WHITE } from './palette.js'
import { calmPrice, price, SWAP, wildPrice, wrongPrice } from './prices.js'
import { ahead, BREAK_END, each, landmark, near, passAt, PLACE, roadAt, TITLE, yawAt } from './road.js'
import { hud, say, sign, spot } from './signs.js'

// A street full of traders.
export function street({ t, n }) {
  // The street of the opening is so many houses long. The numbering starts after it.
  const opening = 45
  each(-1408 - opening * 128, PLACE.queue - 40, 128, (z, house) => {
    const i = house - opening
    for (const s of [-1, 1]) {
      const nf = ramp(toCamera(s * 120, z + 60)[1], 70, 150)
      const T = facade(Math.floor(rand(i, s + 4) * 8), blur(t))
      wall(s * 180, z, s * 180, z + 128, 0, T.height, T, { fog: 900 })
      if (nf <= 0) continue
      if (Math.abs(z + 30 - PLACE.sign) > 90) stand(lamp(), s * 108, 0, z + 30, 1, { a: nf })
      for (const m of [0, 1]) {
        if ((m && (z > PLACE.ask + 900 || rand(i + 3, s) < 0.6)) || (!m && rand(i, s) <= 0.4)) continue
        const k0 = [0, 3, 5, 1, 4, 2][(((2 * i + 1 - m + (s > 0 ? 3 : 0)) % 6) + 6) % 6]
        const k = k0 == 2 && s < 0 && Math.abs(z + 84 - m * 52 - roadAt(3.6)) < 260 ? 5 : k0
        const u = Math.sin(alive() * (2 + rand(i + m, s + 2) * 1.5) + i * 2 + s + m) > 0.5 ? 1 : 0
        const x = s * (132 + rand(i + m) * 16 - m * 12)
        const q = z + 84 - m * 52
        const far = Math.abs(q - n)
        if (q > PLACE.queue - 24) continue
        const on = t > -19.8 && far < (t + 19.8) * 420 && far > (t + 15.2) * 420
        stand(on ? tint('tr' + k + u, trader(k, u), 'b') : trader(k, u), x, 0, q, 1, { a: nf })
        if (on && !m) stand(tag('{ }', '#a9d6ff'), x, 57, q, 0.8, { a: nf })
      }
    }
  })
  if (t > -26.9 && t < 9) {
    const fork = Math.floor((passAt(-13.2) + 64) / 16) * 16
    const end = fork + 760 * ease(ramp(t, -13, -10.2))
    const a = 1 - ramp(t, -5.4, -4.2)
    ribbon(calmPrice, 96, -1300, fork, WHITE, { fill: 1, w: 1.7, a: ramp(t, -26.9, TITLE), on: ahead })
    if (t > -13 && a > 0) {
      ribbon(calmPrice, 96, fork, end, WHITE, { w: 1.7, a, on: ahead })
      ribbon((z) => wildPrice(z, fork), 96, fork, end, GOLD, { w: 1.7, st: 8, a, on: ahead })
    }
  }
  question(t)
  if (t < 10) stand(trader(2, t < 4.3 ? 1 : 0), -74, 0, roadAt(3.6) + 6, 1.05, { flip: true })
  if (t < 14.96)
    for (let i = 0; i < 320; i++) {
      // Each one flies 500 of the way, and then starts again.
      const p = ((alive() * (20 + rand(i + 2) * 20)) / 500 + rand(i + 12)) % 1
      const z = rand(i) * (PLACE.queue + 300) - 300 + p * 500
      const y = 96 + rand(i + 6) * 70 + Math.sin(alive() * 2 + i) * 5
      if (z < PLACE.queue && near(z))
        stand(mail(), (i % 2 ? 1 : -1) * (52 + rand(i + 9) * 70), y, z, 1, {
          a: ramp(t, -20.6, -18.6) * ramp(p, 0, 0.1) * (1 - ramp(p, 0.9, 1)),
        })
    }
  say(t, -23.6, 'FLASH-ABIDES', GOLD, wide ? 62 : 46, { d: 190, b: 3, e: 3 })
  say(t, 7.4, 'INSIDE ABIDES', ORANGE, 34, { d: 170, b: 2.2, e: 1 })
}

// The question: two more traders, who hop along for a while, and what each pair of runs answers.
function question(t) {
  if (t > -15 && t < 2)
    for (const i of [0, 1]) {
      const d = ramp(t, -13.9 + i * 0.45, -13.1 + i * 0.45)
      const hop = d >= 1 && !calm ? Math.abs(Math.sin(alive() * 8 + i * 2)) * 8 : 0
      const y = 170 * (1 - d) * (1 - d) + hop
      const z = passAt(-13.2) + ahead + 30 + i * 44
      if (d > 0) stand(tint('new' + i, trader(1 + i * 2, 1), 'y', 255, 255), 52, y, z, 1.05)
    }
  say(t, -12.2, '+2 TRADERS', GOLD, 34, { b: 1.3, e: 0.4, d: 190 })
  say(t, -10.4, 'JUMPIER PRICE?', WHITE, 34, { b: 1, e: 1.2, d: 190 })
  ;[...'YYYNYYYYNN'].forEach((c, i) => {
    const ts = -8.3 + i * 0.52
    const e = ease(ramp(t, ts, ts + 0.3))
    const z = passAt(-8.3) + ahead + 58 + i * 40
    const p = spot(ts + 1.2)
    if (e > 0 && t < 4) {
      const w = 17 * e
      wall(74 - p.cs * w, z + p.sn * w, 74 + p.cs * w, z - p.sn * w, 20, 20 + 50 * e, reply(c == 'Y' ? 1 : 0), {
        a: ramp(toCamera(74, z)[1], 50, 100),
      })
    }
  })
  say(t, 0.4, '1 TRADING DAY', WHITE, wide ? 26 : 34, { b: 2.4, e: 1.6, d: 220 })
  say(t, 0.4, '23 HOURS', ORANGE, wide ? 42 : 52, { b: 1.7, e: 1.6, d: 220, row: 0.72 })
}

// The machine at the end of the queue.
const portal = () =>
  once('portal', () =>
    canvas(300, 210, (q) => {
      box(q, INK, 0, 0, 300, 210)
      box(q, '#3a2632', 3, 3, 294, 207)
      dither(q, '#2c1c28', 3, 3, 294, 207, (x, y) => 0.2 + y * 0.5)
      q.clearRect(104, 96, 92, 114)
      for (const [x, y, w, h] of [
        [98, 90, 104, 6],
        [98, 90, 6, 120],
        [196, 90, 6, 120],
      ])
        box(q, ORANGE, x, y, w, h)
      const w = word('ABIDES', ORANGE, 48)
      q.drawImage(w, (150 - w.width / 2) | 0, 14)
      box(q, INK, 60, 66, 180, 18)
      for (let i = 0; i < 14; i++) box(q, i % 3 ? '#6b3d1c' : ORANGE, 64 + i * 12.6, 70, 9, 10)
      for (const x of [20, 232]) for (let i = 0; i < 6; i++) box(q, i % 2 ? ORANGE : '#6b3d1c', x, 96 + i * 16, 48, 8)
    }),
  )

// Everything waits in one line, and one gate lets it through.
export function queue({ t, n }) {
  const machine = landmark(PLACE.portal)
  if (t > 7.5 && t < 24.33) {
    const bob = (k) => Math.sin(alive() * 2.5 + k) * 2
    for (let k = -6; k < 9; k++) {
      if (!k) continue
      const z = n + k * 54
      if (z > PLACE.queue - 30 && z < PLACE.hall) {
        const past = z > machine
        stand(mail(past ? '#ffe2b8' : '#efe8d0'), 0, 44 + bob(k), z, 1.15, {
          a: k < 0 ? ramp(t, 8.9, 9.7) : 1,
        })
        if (k > 0 && k < 4 && !past)
          stand(tag(String(508 - k * 13), '#ffcf9a'), 0, 24 + bob(k), z, wide ? 0.95 : 0.6, {
            a: ramp(t, 10.67, 11.38) * (1 - ramp(t, 14.96, 15.56)),
          })
      }
    }
    stand(tag('508', GOLD), 0, 52, n + 14 * cosYaw * cosYaw, wide ? 0.85 : 0.7, {
      key: RAD - 2,
      a: ramp(t, 9.72, 10.43) * (1 - ramp(t, 14.96, 15.56)),
    })
  }
  each(PLACE.queue, PLACE.hall - 60, 210, (z, i) => {
    for (const s of [-1, 1]) {
      block(s * 170 - 14, s * 170 + 14, z + 30, z + 150, 0, 96 + rand(i, s) * 70, ['#4a3040', '#2c1f2e', '#1f1622'])
      if (t > 24.33) continue // out of sight
      for (let k = 0; k < 4; k++)
        poly(
          [
            [s * 155.8, 22 + k * 16, z + 45],
            [s * 155.8, 22 + k * 16, z + 135],
            [s * 155.8, 28 + k * 16, z + 135],
            [s * 155.8, 28 + k * 16, z + 45],
          ],
          rand(i * 4 + k, Math.floor(alive() * 1.2 + rand(i + k, s)) + s) > 0.45 ? ORANGE : '#4a2a26',
        )
    }
  })
  if (t > 2 && near(machine)) {
    wall(-150, machine, 150, machine, 0, 210, portal(), { a: ramp(t, 2, 5) })
    const f = (passAt(t) / 54) % 1
    const lit =
      0.5 *
      ramp(t, 12.4, 13) *
      (1 - ramp(t, 21, 21.5)) *
      (f < 0.5 ? ease(ramp(f, 0, 0.3)) * (1 - ease(ramp(f, 0.3, 0.5))) : 0)
    if (lit > 0.02) wall(-46, machine + 1, 46, machine + 1, 0, 114, spark('#ffd9a0'), { a: lit })
  }
  say(t, 18.3, '1 RUN = 1 MINUTE', ORANGE, 28, { b: 2, e: 1.4, d: 110, key: RAD + 4 })
}

// The exchange, and its order book as two rows of bars, which run along.
export function exchange({ t }) {
  each(PLACE.hall, PLACE.twin - 20, 192, (z) => {
    for (const s of [-1, 1]) wall(s * 190, z, s * 190, z + 192, 0, 200, hallTex(0, blur(t)), { fog: 1100 })
  })
  each(PLACE.hall, PLACE.twin, 384, (z, i) => {
    stand(column(), 156, 0, z)
    if (i % 2) stand(column(), -164, 0, z)
  })
  if (t > 18 && t < 45)
    for (let i = -11; i < 11; i++) {
      const ask = i >= 0
      const j = ask ? i : -1 - i
      const z = passAt(31) + ahead + 26 + i * 30
      const full = 16 + j * 6 + rand(i + 40) * 26
      const h = ask && i == 0 ? full * (1 - ease(ramp(t, 31.7, 32.5))) : full
      if (z > PLACE.hall && z < PLACE.twin && h > 1)
        block(-116, -74, z, z + 22, 0, h, ask ? ['#ff9a90', '#d2564f', '#a33b3b'] : ['#9af0c4', '#4fc38a', '#2f8a60'])
    }
  say(t, 25.91, 'BUYERS', GREEN, 38, { d: 150, s: -60, b: 3, e: 2 })
  say(t, 28.6, 'SELLERS', '#ff7a70', 38, { d: 150, s: 104, b: 2.2, e: 1.2 })
  trade(t)
  say(t, 32.4, 'OrderExecuted, twice', GOLD, wide ? 30 : 25, { b: 0.7, e: 1.2, d: 150, s: wide ? 28 : 42 })
  say(t, 12.6, 'PriorityQueue.get()', ORANGE, 28, { b: 2, e: 1.6, d: 120 })
}

// How far apart the two traders stand.
export const gap = () => (wide ? 74 : 54)

// The trade, hand to hand.
function trade(t) {
  const TD = gap()
  if (t > 31.65 && t < 33.2) {
    for (let i = 0; i < 36; i++) {
      const k = t - 31.65
      const b = rand(i) * 6.283
      const v = 30 + rand(i + 4) * 90
      const y = 34 + Math.sin(b) * v * k + 30 * k - 90 * k * k
      if (y > 0 && k < 1.3)
        stand(spark(i % 2 ? GOLD : WHITE), 0, y, PLACE.trade + TD / 2 + Math.cos(b) * v * k, 2 + rand(i) * 3)
    }
  }
  if (t > 28 && t < 36.5) {
    const zt = PLACE.trade
    const go = Math.max(0, t - 33.1)
    const mz = zt + TD + 190 * (1 - ease(ramp(t, 28.1, 30.2))) - Math.min(1, go / 0.7) * go * 260
    const mx = -26 * ease(ramp(t, 33.1, 33.7))
    const run = t < 30.1 || t > 33.1
    const pose = run ? 'run' + (Math.floor(t * 10) % 4) : tradePose(t)
    const hy = run && Math.floor(t * 10) % 2 ? 2 : 0
    stand(maki(pose), mx, hy, mz, 1, { key: go > 0.2 ? RAD + 12 : RAD - 1 })
    const HB = wide ? 24 : 18
    const B = [0, 25, zt + HB]
    const Q = [0, 26, zt + TD - HB - 1]
    const pk = [0, 15, zt]
    const mp = [0, 15, mz]
    const q = ease(ramp(t, 31.15, 32.15))
    const mv = (a, b, p, h = 0) => [
      a[0] + (b[0] - a[0]) * p,
      a[1] + (b[1] - a[1]) * p + Math.sin(p * 3.1416) * h,
      a[2] + (b[2] - a[2]) * p,
    ]
    const held = () => (o1 > 0.85 && q < 0.03) || (q > 0.97 && o2 < 0.15)
    const put = (v, [x, y, z], k, key) => stand(ourLetter(v), x, y - 14 * k, z, k, { key: held() ? RAD - 0.5 : key })
    const o1 = ease(ramp(t, 30.4, 30.95))
    const o2 = ease(ramp(t, 32.55, 33.1))
    const K = wide ? 0.56 : 0.4
    if (t > 30.4 && t < 33.1) {
      const a = o2 ? mv(Q, mp, o2) : mv(mv(pk, B, o1, 8), Q, q, 26)
      const b = o2 ? mv(B, pk, o2, 8) : mv(mv(mp, Q, o1, 8), B, q, -6)
      if (o2 < 1)
        put(q > 0.5 ? 1 : 2, q > 0 || o2 ? b : mv(mp, Q, o1, 8), 0.3 + (K - 0.3) * (o2 ? 1 - o2 : o1), RAD - 4)
      if (o2 < 0.95) put(q > 0.5 ? 1 : 0, a, 0.3 + (K - 0.3) * (o2 ? 1 - o2 : o1), RAD - 5)
    }
    const ta1 = ramp(t, 29.9, 30.3) * (1 - ramp(t, 31.4, 31.7))
    const k0 = wide ? 1 : 0.7
    stand(tag('BUY', GREEN), 0, 51, zt, k0, { key: RAD - 6, a: ta1 })
    stand(tag('SELL', '#ff9a90'), 0, 51, zt + TD, k0, { key: RAD - 6, a: ta1 })
    const tb = ramp(t, 31.8, 32.1) * (1 - ramp(t, 33, 33.3))
    for (const z of [zt, zt + TD]) stand(tag('FILLED', GOLD), 0, 51, z, k0, { key: RAD - 6, a: tb })
  }
}

// Two programs side by side: orange is the original, blue is the copy, until two messages swap places.
export function contest({ t, n, red }) {
  if (t > 28.85 && t < 57.7) {
    const z1 = Math.min(passAt(t) - 22, passAt(45.66))
    const z0 = passAt(31) + 20
    ribbon(price, -34, z0, z1, ORANGE, { fill: 1, on: ahead })
    ribbon(wrongPrice, 34, z0, z1, (z) => (z < SWAP ? BLUE : RED), { fill: 1, on: ahead })
    if (t > 39.4 && t < 43.5) {
      const q = ease(ramp(t, 39.4, 40.2))
      const a = 3.1416 * ease(ramp(t, 41.5, 42.7))
      const tg = 1 - Math.sin(a) ** 0.5
      const o = q * (wide ? 62 : 31) * Math.cos(a)
      stand(mail(), cosYaw * o, 47 - Math.sin(a) * 18, n - sinYaw * o, wide ? 1.35 : 1.1, {
        key: a > 0 && a < 3.14 ? RAD + 1.5 : 19,
        a: q,
      })
      for (const [m, c, s] of [
        [1, '#e9e6dc', 'SENDER 42'],
        [-1, GOLD, 'SENDER 17'],
      ]) {
        stand(
          wide ? chip('TIME 508', s, c) : chip('508', s.replace('SENDER', 'FROM'), c),
          cosYaw * o * m,
          (wide ? 18 : 26) - Math.sin(a) * 18 * m,
          n - sinYaw * o * m,
          wide ? 0.62 : 0.36,
          { key: 18, a: q * tg * (1 - ramp(t, 43.1, 43.4)) },
        )
      }
    }
    say(t, 40.8, 'SAME NANOSECOND', WHITE, wide ? 27 : 22, { b: 1, e: 0.8, d: 130 })
  }
  const st = Math.floor(steps(t))
  if (t > 37.2 && t < 55)
    for (let i = 0; i < 12; i++) {
      const place = passAt(37.64) + 22 + i * 54
      const z = place + ahead
      const a = ramp(n - z, -6, 16)
      if (a > 0)
        for (const s of [-1, 1]) {
          const x = s * (wide ? 66 : 46)
          const bad = s > 0 && place > SWAP
          wall(
            x - 23,
            z,
            x + 23,
            z,
            2,
            70,
            still('side', (i + (bad ? 2 : 0) + st) % 4, s < 0 ? 'o' : bad ? 'r' : 'b', s > 0),
            { a: a * ramp(toCamera(x, z)[1], 70, 190) },
          )
        }
    }
  if (red > 0 || (t > 43.5 && t < 52.08)) {
    const over = { key: 1 }
    const ring = (txt, ts, c) => {
      const a = 1 - ramp(Math.abs(yawAt(t) - yawAt(ts)), 15, 22)
      if (a > 0 && t < 52.08)
        sign(ts, word(txt, c), cam.y + ((horizonY - 6) * 290) / F - 34, 34, {
          d: 160,
          a: Math.ceil(a * 6) / 6,
          ...over,
        })
    }
    ring('ONE SWAP', 44.47, WHITE)
    ring('A NEW MARKET', 46.85, WHITE)
    ring('SCORE: ZERO', 49.22, WHITE)
    if (t >= 43.5 && t < 50.3) {
      for (const x of [-2.5, 2.5]) wall(x, PLACE.stop - 52, x, PLACE.stop + 52, 0, 92, paneTex())
      for (const z of [-52, 52]) wall(-2.5, PLACE.stop + z, 2.5, PLACE.stop + z, 0, 92, spark('#d5eeff'))
    }
  }
  if (t >= 50.3 && t < 54.04)
    for (let i = 0; i < 112; i++) {
      const k = t - 50.3
      const a = ((i % 14) + 0.5) / 14 - 0.5 + (rand(i) - 0.5) * 0.05
      const b = (((i / 14) | 0) + 0.5) / 8 + (rand(i + 3) - 0.5) * 0.08
      const y = b * 92 - 4 + (rand(i + 6) * 70 - 10) * k - 170 * k * k
      if (y > -12)
        stand(
          shard(i, Math.floor(k * 6 + i)),
          (rand(i + 5) - 0.5) * 190 * k,
          Math.max(0, y),
          PLACE.stop + a * 104 + a * (120 + rand(i + 8) * 130) * k + k * 60,
          0.74,
        )
    }
  say(t, 53.4, 'EXACT FIRST', GOLD, 42, { b: 2, e: 1.4, d: 200 })
}

// A hundred new markets, all the same, and nine bugs that were caught.
export function proof({ t, n }) {
  each(PLACE.proof, PLACE.fast - 60, 168, (z, i) => {
    for (const s of [-1, 1])
      for (const y of [4, 72])
        wall(s * 166, z, s * 166, z + 154, y, y + 62, chartTex((i * 3 + s + y + 9) % 9, blur(t)), { fog: 1500 })
  })
  say(t, 85.15, '100 / 100 THE SAME', WHITE, 34, { d: 200, b: 3, e: 1.6 })
  say(t, 90.09, '9 / 9 BUGS CAUGHT', GOLD, 34, { d: 200, b: 3, e: 1.6 })
  for (let i = 0; i < 9; i++) {
    const z = roadAt(87.51) + i * 270
    if (near(z)) stand(bug(), (i % 2 ? 1 : -1) * 78, 0, z, 1.2)
  }
  if (t > 83 && t < 87.7) {
    const st = Math.floor(steps(t)) % 4
    const j = ease(ramp(t, 86.5, 87.6))
    for (let i = 0; i < 100; i++) {
      const row = (i / 10) | 0
      const q = ease(ramp(t, 83.1 + row * 0.09, 83.9 + row * 0.09)) * (1 - j)
      const x = ((i % 10) - 4.5) * 30 * q
      const z = n + (62 + row * 44) * q
      if (q > 0.01)
        stand(farRunner('back', st, row < 3 ? 0 : row < 7 ? 1 : 2), x, st % 2 ? 2 : 0, z, 1, { a: Math.min(1, q * 2) })
    }
  }
}

// One hour on a clock face, or the part p of it.
const hourClock = (id, c, d, p) =>
  once('hour' + id, () =>
    canvas(44, 56, (q) => {
      box(q, INK, 20, 40, 4, 16)
      for (let y = 0; y < 44; y++)
        for (let x = 0; x < 44; x++) {
          const r = Math.hypot(x - 21.5, y - 21.5)
          const a = (Math.atan2(x - 21.5, 21.5 - y) / 6.2832 + 1) % 1
          if (r < 22) box(q, r > 20.4 ? WHITE : r > 18 ? INK : a <= p ? c : d, x, y, 1, 1)
        }
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * 6.2832
        box(q, INK, 21 + Math.sin(a) * 15.5, 21 - Math.cos(a) * 15.5, 2, 2)
      }
      if (p == 1) {
        const a = (id / 12) * 6.2832
        for (let k = 0; k < 11; k++) box(q, INK, 21 + Math.sin(a) * k * 0.8, 21 - Math.cos(a) * k * 0.8, 2, 2)
        box(q, INK, 21, 8, 2, 14)
      }
    }),
  )

// The results, drawn to scale: two units of blue, thirty-eight hundred of orange.
export function results({ t, n, drop }) {
  if (t > BREAK_END - 0.5 && t < 158.4) {
    const z = PLACE.bar
    const BH = 30
    const e = wide
    const o0 = e ? -120 : -54
    const o1 = e ? -70 : -28
    const b0 = e ? 44 : 20
    const b1 = e ? 80 : 40
    const k0 = e ? 1.25 : 0.75
    poly(
      [
        [o0 - 10, 0.4, z - 8],
        [b1 + 10, 0.4, z - 8],
        [b1 + 10, 0.4, z - 3],
        [o0 - 10, 0.4, z - 3],
      ],
      WHITE,
      { key: 1200 },
    )
    block(o0, o1, z, z + 3800, 0, BH, ['#ffc894', ORANGE, '#d9772f'], { key: 900, nofog: 1 })
    block(b0, b1, z, z + 2, 0, BH, ['#d5eeff', BLUE, '#2f69e6'], { nofog: 1 })
    for (const [x, a, b, c] of [
      [(b0 + b1) / 2, 'FLASH-ABIDES', '32 ms', '#a9d6ff'],
      [(o0 + o1) / 2, 'ABIDES', '1 MINUTE', '#ffc894'],
    ]) {
      stand(tag(b, c), x, BH + 4, z, k0, { key: RAD + 2, whole: 1 })
      stand(tag(a, c), x, BH + 4 + 22 * k0, z, k0, { key: RAD + 2, whole: 1 })
    }
    for (const k of [250, 500, 750, 1000, 1250, 1500, 1750, 1900]) {
      const q = z + k * 2 - (k == 1900 ? 4 : 0)
      if (near(q, 1200))
        poly(
          [
            [o1 + 0.5, 0, q],
            [o1 + 0.5, BH, q],
            [o1 + 0.5, BH, q + 4],
            [o1 + 0.5, 0, q + 4],
          ],
          k == 1900 ? GOLD : '#fff0d8',
          { key: 889 },
        )
    }
    if (t > 144.4 && t < 152) {
      const k = clamp(Math.floor((n - z) / 100) * 50, 50, 1900)
      const end = k == 1900
      const a = ramp(t, 144.4, 144.9) * (1 - ramp(t, 151.4, 152))
      hud(k.toLocaleString('en') + ' x 32 ms', end ? GOLD : WHITE, e ? 10 : 96 - drop * 0.88, e ? 34 : 25, a)
      if (end) hud('= 1 MINUTE', ORANGE, e ? 46 : 122 - drop * 0.88, e ? 26 : 20, a)
    }
    say(t, 154, '1 TRADING DAY', WHITE, wide ? 20 : 30, { b: 2, e: 0.7, d: 200, top: wide ? 16 : 92 - drop * 0.8 })
    say(t, 154, '43 SECONDS', GOLD, wide ? 34 : 46, {
      b: 1.4,
      e: 0.9,
      d: 200,
      row: 0.66,
      top: wide ? 16 : 92 - drop * 0.8,
    })
  }
  if (t > 148 && t < 158) {
    const q0 = roadAt(151.7) + 60
    for (let i = 0; i < 23; i++) {
      const z = q0 + i * 160
      stand(hourClock((i % 12) + 1, '#ff9a3d', '#c0601a', 1), wide ? -74 : -51, 0, z, 1.25, {
        a: ramp(toCamera(-66, z)[1], 50, 90) * ramp(t, 151.2, 152),
      })
    }
    {
      const z = q0 + 1900
      const a = ramp(toCamera(60, z)[1], 140, 215) * ramp(t, 151.2, 152)
      stand(hourClock('b', '#4fa3ff', '#e8f4ff', 43 / 3600), wide ? 76 : 50, 0, z, 1.55, { a })
    }
  }
}

// The first 200 studies of 5 runs per side, in the order the seeds were run; these 26 found no rise.
const WRONG = new Set([
  1, 42, 47, 50, 59, 68, 69, 79, 81, 85, 86, 95, 96, 98, 104, 105, 110, 127, 137, 145, 157, 170, 172, 174, 182,
  185,
])

// Why it matters: every arrow is one study, and 26 of the first 200 point the wrong way.
const COUNT_START = realTime(161.9)

export function answer({ t, drop }) {
  if (t > 152.31)
    for (let b = 0; b < 2; b++)
      for (let i = 0; i < 200; i++) {
        const z = PLACE.why + 600 + b * 4250 + Math.floor(i / 10) * 165
        const c = (i % 10) - 4.5
        const x = c * 36 + Math.sign(c) * 18 + (Math.floor(i / 10) % 2) * 6
        const bad = !b && WRONG.has(i)
        if ((!b || i < 100) && near(z, 1000))
          stand(
            arrow(bad ? VIOLET : GREEN, bad),
            x,
            bad ? 4 : 4 + (calm ? 0 : Math.abs(Math.sin(i + alive() * 2)) * 2),
            z,
            1.35,
          )
      }
  say(t, 158.8, '5 RUNS EACH: 26 WRONG', VIOLET, 30, { b: 2.8, e: 1.6, d: 210 })
  say(t, 161.4, '100 RUNS EACH: 0 WRONG', GREEN, 30, { b: 1.3, e: 0.1, d: 210 })
  say(t, 167.4, 'YES: 11% JUMPIER', GOLD, 44, { b: 2.2, e: 1.8, d: 200 })
  if (t > 164 && t < 171) {
    const z0 = passAt(164.4)
    const z1 = z0 + 1500 * ease(ramp(t, 165, 168.6))
    const a = 1 - ramp(t, 169, 169.8)
    const up = (z) => (calmPrice(z) - 80) * 0.8 + 50
    ribbon(up, -70, z0, z1, WHITE, { w: 2, a, key: RAD + 66, on: ahead })
    const wild = (z) => up(z) + (wildPrice(z, z0) - calmPrice(z)) * 0.9
    ribbon(wild, -70, z0, z1, GOLD, { w: 2, st: 8, a, key: RAD + 65, on: ahead })
    for (const i of [0, 1]) {
      const e = ease(ramp(t, 164.7 + i * 0.25, 165.4 + i * 0.25)) * (1 - ease(ramp(t, 169, 169.7)))
      const A = (i ? 1 : -1) * (wide ? 78 : 40)
      const D = RAD + 26
      if (e > 0)
        stand(
          tint('new' + i, trader(1 + i * 2, 1), 'y', 255, 255),
          cam.x + sinYaw * D + cosYaw * A,
          (calm ? 0 : Math.abs(Math.sin(alive() * 6 + i * 2)) * 7) + 170 * (1 - e),
          cam.z + cosYaw * D - sinYaw * A,
          1.05,
          { key: RAD + 5 },
        )
    }
  }
  if (t > 161.9 && t < 165.8) {
    const k = clamp((realTime(t) - COUNT_START) / 5, 0, 1)
    const a = 1 - ramp(t, 164.8, 165.8)
    const h = ramp(t, 162, 162.3) * (1 - ramp(t, 164.9, 165.2))
    const e = wide
    const st = steps(t)
    hud(
      once('plate' + e, () =>
        canvas(e ? 190 : 158, e ? 70 : 62, (q) => {
          box(q, '#6fb7ff', 0, 0, q.canvas.width, q.canvas.height)
          box(q, '#0b0b18', 1, 1, q.canvas.width - 2, q.canvas.height - 2)
        }),
      ),
      0,
      e ? 5 : 92 - drop * 0.88,
      e ? 70 : 62,
      h * 0.9,
    )
    hud(
      (Math.floor(k * 50) * 40).toLocaleString('en') + ' RUNS',
      k == 1 ? GOLD : WHITE,
      e ? 10 : 96 - drop * 0.88,
      e ? 34 : 27,
      h,
    )
    hud((k * 5).toFixed(1) + ' SECONDS', k == 1 ? GOLD : '#a9d6ff', e ? 46 : 124 - drop * 0.88, e ? 26 : 21, h)
    for (let i = 0; i < Math.floor(k * 50); i++) {
      const d = RAD + 70 + i * 24
      const s = ((i * 37) % 36) - 18
      stand(
        fortyRuns(Math.floor(st + i * 2.618) % 4, i < 8 ? 0 : i < 22 ? 1 : 2),
        cam.x + sinYaw * d + cosYaw * s,
        0,
        cam.z + cosYaw * d - sinYaw * s,
        1,
        { a },
      )
    }
  }
}

const podium = () =>
  once('one', () =>
    canvas(60, 18, (q) => {
      box(q, GOLD, 0, 0, 60, 18)
      box(q, '#ffe98a', 0, 0, 60, 1)
      const w = word('1', INK, 18, GOLD)
      q.drawImage(w, (30 - w.width / 2) | 0, -1)
    }),
  )

// The confetti at the end. A piece that reaches the ground starts again at the top, but only while the party is on. So
// the first ones come from above, and when you scroll back, those in the air still come down.
// SOUND: cheering from PARTY on. It fades out towards END, where the sound stops with the film.
const PARTY = 173.2
const FALL = 230
const paper = Array.from({ length: 110 }, () => ({}))
function confetti(t, z) {
  paper.forEach((p, i) => {
    const way = (alive() * (26 + rand(i + 5) * 30)) / FALL + rand(i)
    const round = Math.floor(way)
    if (round != p.round || calm) p.falls = t > PARTY
    p.round = round
    if (!p.falls) return
    const x = (rand(i + 40) - 0.5) * 330 + Math.sin(alive() * 1.7 + i) * 5
    const across = z - 150 + rand(i + 60) * 320
    stand(
      spark([GOLD, '#6fb7ff', '#e9e6dc', '#ff8f7a', '#b7a9d6'][i % 5]),
      x,
      210 - (way - round) * FALL,
      across,
      3.4 * Math.abs(Math.sin(alive() * 4 + i)) + 1,
      { a: ramp(toCamera(x, across)[1], 60, 110) },
    )
  })
}

// First of fifty-five.
export function finish({ t }) {
  if (t > 167.8) {
    const z = PLACE.end
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 16; i++) {
        const a = (-172 + (i + r * 0.5) * 10.6) * DEG
        const x = Math.sin(a) * (118 + r * 30)
        const q = z + Math.cos(a) * (118 + r * 30)
        const d = toCamera(x, q)[1]
        if (d < 118 || (Math.abs(x) < 44 && q < z)) continue
        const jump = calm ? 0 : Math.max(0, Math.sin(alive() * (4 + rand(i + r * 9) * 3) + i * 2)) * 8
        const hop = jump * ramp(t, 172.3, 173.8)
        stand(trader((i * 5 + r * 2) % 6, hop > 0.5 ? 1 : 0), x, hop + r * 3, q, 0.82, {
          a: ramp(d, 118, 134) * ramp(t, 169.4, 170.4),
        })
      }
    block(-30, 30, z - 22, z + 22, 0, 18, ['#ffe98a', GOLD, '#c9a02c'])
    wall(-30, z - 22.5, 30, z - 22.5, 0, 18, podium())
    say(t, 177.8, 'FLASH-ABIDES', GOLD, 40, { b: 5, e: 20, d: 190 })
    confetti(t, z)
  }
}
