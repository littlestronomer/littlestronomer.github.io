import { board, bookDraw, heapDraw, turn, writeDraw } from './boards.js'
import { steps } from './clock.js'
import { abides, abidesGlass, HIS, mail, plate, runner, spark, tag } from './drawings.js'
import {
  block, cam, cosYaw, ease, horizonY, onRoad, RAD, ramp, rand, sinYaw, stand, toCamera, W, wall, wide,
} from './engine.js'
import { GOLD, WHITE } from './palette.js'
import { BREAK_START, FIGHT, FIGHT_END, near, PLACE, roadAt } from './road.js'
import { say } from './signs.js'

// Then fast: the five things that make the new engine quick. It tells the messenger where the order goes in each.
export function speed({ t, n, bw, drop }) {
  const stops = {}
  if (t > 89.86 && t < BREAK_START + 0.2) {
    for (let i = 0; i < 1400; i++) {
      const z = PLACE.fast - 60 + rand(i) * (PLACE.glass - PLACE.fast + 100)
      if (!near(z, 1500)) continue
      const s = i % 2 ? 1 : -1
      const l = 80 + rand(i + 3) * 240
      const y = 8 + rand(i + 5) * 170
      const x = s * (120 + rand(i + 7) * 90)
      if (z + l < PLACE.glass)
        wall(
          ...onRoad(x, z),
          ...onRoad(x, z + l),
          y,
          y + 1.5 + rand(i) * 2.5,
          spark(['#d5eeff', '#6fb7ff', '#3f86ff', '#2f69e6', '#1f49c4'][i % 5]),
          t > 98 && t < 137.2 ? { key: Math.max(toCamera(...onRoad(x, z + l / 2))[1], RAD + 70) } : {},
        )
    }
    {
      // The old engine starts beside us, and falls behind.
      const a = ramp(t, 93, 93.5) * (1 - ramp(t, 97, 97.3))
      const lag = 600 * Math.pow(ramp(t, 93.4, 97.3), 1.7)
      if (a > 0) {
        const s = Math.floor(steps(t) - ramp(t, 94.1, 97) * 9 + 40) % 4
        const [x, z] = onRoad(-34, n + 20 - lag)
        stand(abides('run' + s), x, 0, z, HIS, { a })
        stand(tag('ABIDES', '#ffc894'), x, 60, z, 0.62, { a })
      }
    }
    say(t, 95.4, 'THEN FAST', GOLD, 42, { b: 2.2, e: 1.4 })

    // a. one key
    {
      const m = ease(ramp(t, 98.9, 100.2))
      const A = ramp(t, 98.2, 98.7) * (1 - ramp(t, 102.6, 103))
      const k1 = wide ? 1 : 0.52
      if (A > 0) {
        const ride = (T, s, y, w, h, a, kk) => {
          const o = 60
          const x = sinYaw * o + cosYaw * s * k1
          const z = n + cosYaw * o - sinYaw * s * k1
          wall(
            x - (cosYaw * w * k1) / 2,
            z + (sinYaw * w * k1) / 2,
            x + (cosYaw * w * k1) / 2,
            z - (sinYaw * w * k1) / 2,
            y,
            y + h * k1,
            T,
            { key: RAD + kk, a },
          )
        }
        ;[
          ['TIME', '64 bits', GOLD],
          ['FROM', '16 bits', '#6fb7ff'],
          ['TO', '16 bits', '#d5eeff'],
          ['ID', '32 bits', '#8fe0b8'],
        ].forEach(([a, b, c], i) =>
          ride(
            plate(a, b, c),
            (i - 1.5) * (57 + (1 - m) * (wide ? 26 : 3)),
            cam.y + horizonY * 0.73 - 44 + (1 - m) * (i % 2 ? -9 : 3),
            57,
            33.6,
            A,
            40 - i,
          ),
        )
        const q = ease(ramp(t, 100, 100.25)) * (1 - ease(ramp(t, 100.25, 101)))
        if (q > 0) ride(spark(WHITE), 0, cam.y + horizonY * 0.73 - 46, 236, 38, 0.5 * q, 30)
        stand(
          tag('128 BITS, 1 COMPARE', WHITE),
          sinYaw * 60,
          cam.y + horizonY * 0.73 - (wide ? 68 : 62),
          n + cosYaw * 60,
          wide ? 0.95 : 0.62,
          { key: RAD + 30, a: A * ramp(t, 100.3, 100.7) },
        )
      }
    }
    // b. the heap
    stops.heap = board(t, 'heap', 103.6, 110.5, 107.2, bw, wide ? 110 : 136, wide ? 5 : 52 - drop * 0.5, heapDraw)
    // c. the wheel, and the small heap behind it
    if (t > 110.5 && t < 117.5) {
      const p = turn(t, 114)
      const n1 = wide ? 1 : 0.62
      const E0 = ease(ramp(t, 110.6, 111.5)) * (1 - ease(ramp(t, 116.7, 117.4)))
      const E = E0
      const G2 = 0.5 + 0.5 * E0
      const cx = sinYaw * 150 + p.cs * (wide ? 100 : 0)
      const cz = n + cosYaw * 150 - p.sn * (wide ? 100 : 0)
      const cy = cam.y + (horizonY - (wide ? 110 : 128)) / 0.93
      const on = (a, q) => [
        cx + p.cs * Math.cos(a) * q * G2,
        cy + Math.sin(a) * q * G2,
        cz - p.sn * Math.cos(a) * q * G2,
      ]
      const spin = (t - 114.9) * 0.62 + 1.5708
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * 6.283
        for (const [q, k, c] of [
          [80 * n1, 4.4, '#6fb7ff'],
          [50 * n1, 3, '#2f69e6'],
        ])
          stand(spark(c), ...on(a, q), k, { a: E })
      }
      for (let i = 0; i < 16; i++) {
        const a = spin + (i / 16) * 6.283
        const [x, y, z] = on(a, 65 * n1)
        const top = Math.max(0, Math.sin(a)) ** 10
        const full = i == 0 ? 0 : rand(i, 6) > 0.3
        for (let q = 54; q < 78; q += 6) stand(spark('#3f7cf0'), ...on(a + 0.196, q * n1), 2.4, { a: E })
        stand(spark(full || i == 0 ? GOLD : '#12349a'), ...on(a, 42 * n1), 5 * n1, { a: E })
        if (full)
          stand(mail(top > 0.4 ? '#ffe98a' : '#d5eeff'), x, y - 9, z, (0.95 + top * 0.4) * (wide ? 1 : 0.7), { a: E })
      }
      stops.wheel = { x: on(spin, 65 * n1)[0], y: on(spin, 65 * n1)[1], z: on(spin, 65 * n1)[2], k: wide ? 0.8 : 0.55 }
      stand(tag('NEXT', GOLD), ...on(1.5708, 84 * n1), wide ? 1.3 : 0.9, { a: E, key: RAD + 45 })
      const at2 = (s, y) => [sinYaw * 150 + p.cs * s, cam.y + (horizonY - y) / 0.93, n + cosYaw * 150 - p.sn * s]
      if (wide) {
        for (const [s, y] of [
          [-128, 64], [-170, 94], [-142, 94], [-114, 94], [-86, 94],
        ])
          stand(mail('#ffcf9a'), ...at2(s, y), 1, { a: E })
        stand(tag('HEAP 2.7%', '#ffcf9a'), ...at2(-128, 40), 1.25, { a: E, key: RAD + 45 })
        stand(tag('WHEEL', WHITE), ...at2(100, 106), 1.25, { a: E, key: RAD + 45 })
        stand(tag('97.3%', WHITE), ...at2(100, 128), 1.25, { a: E, key: RAD + 45 })
        const f = ((t - 111.6) % 1.8) / 1.2
        if (f > 0 && f < 1) {
          const s = 20 - 148 * f
          stand(mail('#ffcf9a'), ...at2(s, 78 - 10 * Math.sin(f * 3.14) - 14 * f), 0.9, { a: E })
        }
      } else {
        stand(tag('WHEEL 97.3%', WHITE), ...at2(0, 36), 0.95, { a: E })
        stand(tag('HEAP 2.7%', '#ffcf9a'), ...at2(0, 56), 0.95, { a: E })
      }
    }
    // d. writing the output
    board(
      t,
      'write',
      117.4,
      124.1,
      120.8,
      wide ? (W < 458 ? 370 : 440) : W - 6,
      wide ? 108 : 214,
      wide ? 6 : 2,
      writeDraw,
    )
    // f. the book
    stops.book = board(t, 'book', 130.4, FIGHT, 133.8, bw, wide ? 110 : 134, wide ? 4 : 60 - drop * 0.58, bookDraw)
    if (t > 121.3 && t < BREAK_START)
      for (let i = 0; i < 90; i++) {
        const z = roadAt(123.6) + i * 112
        if (near(z, 900)) {
          const lit = z > n + 6 && roadAt(123.6) + (i >> 2) * 448 < n + 800
          for (const x of [66, -66]) {
            block(
              x - 9,
              x + 9,
              z,
              z + 62,
              0,
              lit ? 16 : 3,
              lit ? ['#d5eeff', '#4fa3ff', '#2f69e6'] : ['#12349a', '#0b2272', '#081a5c'],
            )
            if (lit && (i & 1) == x > 0) {
              const [a, b] = onRoad(x, z + 31)
              stand(tag('+' + (40 + Math.floor(rand(i, x) * 60)), '#d5eeff'), a, 20, b, 0.8, {
                whole: 1,
                a: ramp(toCamera(a, b)[1], 90, 150),
              })
            }
          }
        }
      }
    say(t, 127.2, '4 DRAWS AT A TIME', WHITE, wide ? 30 : 24, { b: 2.4, e: 2.2, d: 210 })
    // Before this the glass grows in fight.js.
    if (t >= FIGHT_END) wall(-190, PLACE.glass, 190, PLACE.glass, 0, 200, abidesGlass())
    if (t >= FIGHT_END && n < PLACE.glass - 1)
      stand(runner('front', Math.floor(steps(t)) % 4), 0, 0, 2 * PLACE.glass - n, 1, {
        a: 0.5 * ramp(t, FIGHT_END, FIGHT_END + 0.15),
        nofog: 1,
        key: toCamera(0, PLACE.glass)[1] - 1,
      })
  }
  return stops
}
