import { heapAt } from './boards.js'
import { alive, steps } from './clock.js'
import {
  bigPocket, filmGlass, ghost, GHOST_BLUES, ourLetter, pocket, runner, spark, tradePose,
} from './drawings.js'
import {
  calm, cam, centerX, clamp, cosYaw, ease, g, H, horizonY, onRoad, poly, RAD, ramp, rand, sinYaw, stand, toCamera, W,
  wall, wide,
} from './engine.js'
import { fighting } from './fight.js'
import { behind, dash } from './opening.js'
import { GOLD } from './palette.js'
import { ahead, BREAK_END, BREAK_START, passAt, PLACE, roadAt, TITLE, yawAt } from './road.js'
import { spr } from './sprites.js'

// The figure in the glass, k = 0 where the runner stood, k = 1 where the film's figure stands.
export const inGlass = (k, a) => {
  const e = k * k
  const u = Math.min(H / 180, W / 170)
  const z = 1.8 * u
  const s0 = 2
  const s1 = 1.79 * z
  const s = s0 + (s1 - s0) * e
  const x0 = centerX
  const x1 = centerX + 9.6 * u
  const y0 = horizonY + cam.y * 2 - 102
  const y1 = H * (wide ? 0.5 : 0.62) - 92.4 * u
  const x = x0 + (x1 - x0) * e
  const y = y0 + (y1 - y0) * e
  const T = runner('front', 0)
  const px = -14 + (20.7 * u + 14) * e
  const py = 74 + (61 * z + u - 74) * e
  const pw = 36 + (26 * z - 36) * e
  g.globalAlpha = a
  g.drawImage(T, Math.round(x - (T.width * s) / 2), Math.round(y), Math.round(T.width * s), Math.round(T.height * s))
  g.globalAlpha = 1
  if (k < 1)
    g.drawImage(
      bigPocket(),
      Math.round(x + px - pw / 2),
      Math.round(y + py - pw / 2.6),
      Math.round(pw),
      Math.round((pw * 17) / 26),
    )
}

// Our order, and the one who carries it: it rides in a pocket, and comes out when it has something to do.
export function messenger({ t, n, bw }, stops) {
  if (fighting(t)) return
  const held = t >= 43.5 && t < 50.3
  const landed = ease(ramp(t, 172.4, 173.8))
  const deg = ((-yawAt(t) % 360) + 360) % 360
  const view = deg < 36 || deg > 324 ? 'back' : deg < 144 ? 'right' : deg < 216 ? 'front' : 'left'
  const through = t > 136.85 && t < BREAK_START
  const seal = t > 31.65 ? 1 : 0
  const late = t > BREAK_END - 0.1 && t < 144.8 ? -210 * (1 - ease(ramp(t, 142.7, 143.8))) : 0
  const up = landed * 18 + Math.sin(landed * 3.1416) * 16
  const still = t > 30.3 && t < 33.6
  const st = still ? 1 : Math.floor(steps(t)) % 4
  const hop = calm || landed || still ? 0 : st % 2 ? 2 : 0
  const nx = cosYaw * late
  const nzz = n - sinYaw * late + landed * (PLACE.end - n) - behind(t)
  const pd = view == 'back' ? 7 : view == 'front' ? -7 : view == 'left' ? 1 : -1
  const pk = { x: nx + cosYaw * pd, y: 14 + up + hop, z: nzz - sinYaw * pd, k: 0.36 }
  const over = (k) => ({ x: 0, y: up + 62 + Math.sin(alive() * 3) * 1.2, z: nzz, k })
  const OUT = [
    // In the trader's hand, until he is there. Then it flies after him.
    [-99, 4.6, () => ({ x: -55, y: 50, z: (t < 3.6 ? roadAt(3.6) : passAt(3.6) + ahead) + 5, k: 0.6 })],
    [
      39.2,
      52.2,
      () => {
        if (t >= 43.5) return over(1)
        const a = 3.1416 * ease(ramp(t, 41.5, 42.7))
        const o = -(wide ? 62 : 31) * Math.cos(a)
        return { x: cosYaw * o, y: 61 + Math.sin(a) * 18, z: n - sinYaw * o, k: 1 }
      },
    ],
    [
      97.3,
      103.5,
      () => ({
        x: sinYaw * 60,
        y: cam.y + horizonY * 0.73 - 27,
        z: n + cosYaw * 60,
        k: 1,
        a: 1 - ramp(t, 98.2, 98.6) * (1 - ramp(t, 102.6, 103)),
      }),
    ],
    [104.5, 108.9, () => stops.heap && stops.heap(...heapAt(t - 103.6, bw - 12))],
    [111.7, 115.9, () => stops.wheel],
    [
      131.3,
      136.1,
      () => {
        const cw = Math.floor((bw - 20) / (wide ? 17 : 9))
        const k = Math.min(8, 2 + Math.floor(rand(0, 3) * 3))
        return stops.book && stops.book((bw - 12) / 2 - cw, (wide ? 104 : 128) - 30 - k * 9 - 3, wide ? 0.62 : 0.5)
      },
    ],
    [172.7, 1e9, () => ({ x: nx - cosYaw * 15, y: up + 52 + Math.sin(alive() * 3) * 1.2, z: nzz + sinYaw * 15, k: 0.95 })],
  ]
  let out = 0
  let L = { ...pk }
  for (const [a, b, f] of OUT)
    if (t > a && t < b && !held) {
      const T = f()
      if (T) {
        out = ease(ramp(t, a, a + 0.75)) * (1 - ease(ramp(t, b - 0.75, b)))
        for (const c of ['x', 'y', 'z', 'k']) L[c] = pk[c] + (T[c] - pk[c]) * out
        L.y += Math.sin(out * 3.1416) * 12
        L.a = T.a ?? 1
      }
    }
  if (!held) {
    const v = clamp((roadAt(t + 0.05) - roadAt(t - 0.05)) / 0.1 / 540, 0, 1)
    const N = 6 + Math.round(v * 16)
    const fast = Math.max(dash(t), ramp(t, 92.21, 95.97) * (1 - ramp(t, 152.31, 156.4)))
    const side = ramp(Math.abs(sinYaw), 0.25, 0.7)
    const flat = ramp(Math.abs(sinYaw), 0.6, 0.85)
    if (!through)
      for (let i = 1; i <= N; i++) {
        const z = pk.z - i * (8 + v * 22) - 6
        const k = 1 - i / (N + 1)
        if ((z > roadAt(4) || t < TITLE) && n - z < RAD - 40 + 400 * Math.abs(sinYaw))
          for (let j = 0; j < 2; j++) {
            const [a, b] = onRoad(nx + (rand(i + j * 9) - 0.5) * 14, z)
            stand(
              spark(['#ffe98a', GOLD, '#ff9a3d', '#6fb7ff'][Math.min(3, Math.floor((i / N) * 4))]),
              a,
              8 + up + rand(i + j * 31) * 14,
              b,
              1.2 + 2.2 * k,
              {
                key: RAD + 20 + i,
                a: (0.35 + 0.6 * k) * (0.15 + 0.7 * side) * (1 - landed) * (still ? 1 - ramp(t, 30.3, 30.8) : 1),
              },
            )
          }
      }
    const T =
      landed > 0.6 || (t > -26.6 && t < -21.4)
        ? spr('cheer')
        : still
          ? spr(tradePose(t))
          : runner(view == 'back' || view == 'front' ? view : 'side', st)
    const fl = view == 'left'
    if (fast * flat > 0.05 && !through)
      for (let i = 5; i; i--) {
        const s = (st + 4 - (i % 4)) % 4
        const G = runner('side', s)
        const zz = nzz - i * (23 + v * 8)
        const e = fast * flat * (0.85 - 0.13 * i)
        const gl = Math.max(1 - ramp(t, 97.6, 98.4), ramp(t, 124, 124.6) * (1 - ramp(t, 129.8, 130.4)))
        const [a, b] = onRoad(nx, zz)
        stand(ghost(G, 'side' + s, GHOST_BLUES[i - 1]), a, 0, b, 1, { flip: fl, key: RAD + 8 + i, a: e })
        if (gl > 0)
          wall(...onRoad(nx, zz - (fl ? -17 : 17)), ...onRoad(nx, zz + (fl ? -17 : 17)), -1, 60, filmGlass(), {
            key: RAD + 7.5 + i,
            a: gl * fast * flat * (1 - 0.12 * i),
          })
      }
    poly(
      [
        [-14, 0, 0], [-9, 0, 6], [9, 0, 6], [14, 0, 0], [9, 0, -6], [-9, 0, -6],
      ].map(([a, , c]) => [nx + a, 0.3, nzz + c]),
      '#000000',
      { a: 0.35 * (1 - landed), nofog: 1, key: RAD + 30 },
    )
    stand(T, nx, up, nzz, 1, { flip: fl, key: RAD - 1 })
    if (out > 0.02)
      stand(ourLetter(seal), L.x, L.y - 14 * L.k, L.z, L.k, {
        key: t < 3.85 ? toCamera(L.x, L.z)[1] + 4 : landed > 0.2 ? RAD : t > 39.2 && t < 43.5 ? 17 : RAD - 3,
        a: L.a,
      })
    else if (!(t > 30.4 && t < 33.1)) stand(pocket(seal), pk.x, pk.y - 5, pk.z, 1, { key: RAD - 2 })
  }
}
