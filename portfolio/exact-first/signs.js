/* Signs: each is turned to face the camera as it will be at time ts, when the runner gets to it. */
import {
  along, cam, centerX, clamp, cosYaw, DEG, F, H, horizonY, once, onRoad, RAD, ramp, sinYaw, stand, toCamera, W, wall,
  wide, word,
} from './engine.js'
import { ahead, HEIGHT, passAt, yawAt } from './road.js'

export const eyeHeight = (t) =>
  wide
    ? along(t, [
        [0, 0.45],
        [52.08, 0.45],
        [56.27, 0.485],
        [79.78, 0.485],
        [85.15, 0.45],
        [166.8, 0.45],
        [171.8, 0.535],
        [182.8, 0.535],
      ]) - (H < 262 ? 0.028 : 0)
    : along(t, [
        [-26, 0.48],
        [94, 0.48],
        [99, 0.52],
        [137, 0.52],
        [143, 0.48],
        [182.8, 0.48],
      ]) - clamp(((422 - H) / 422) * 0.32, 0, 0.08)
const horizonAt = (t) => H * eyeHeight(t) - (along(t, HEIGHT) - 46) * 2

export const spot = (ts) =>
  once('spot' + wide + ts, () => {
    const y = yawAt(ts) * DEG
    return { z: passAt(ts), sn: Math.sin(y), cs: Math.cos(y) }
  })

export function sign(ts, tex, y, h, o = {}) {
  const p = spot(ts)
  const n = wide ? 1 : 0.6
  const k = h * n
  const w = ((o.w || (tex.width * h) / tex.height) * n) / 2
  const d = o.d ?? 170
  const s = (o.s || 0) * n
  const [x, z] = onRoad(p.sn * d + p.cs * s, p.z + ahead + (o.on ?? 0) + p.cs * d - p.sn * s)
  let v = 1
  if (o.whole) {
    const [a, d] = toCamera(x - p.cs * w, z + p.sn * w)
    const [b, e] = toCamera(x + p.cs * w, z - p.sn * w)
    if (d < 20 || e < 20) return
    const l = centerX + (a * F) / d
    const q = centerX + (b * F) / e
    const Y = horizonY + ((cam.y - y - k) * F) / ((d + e) / 2)
    v = ramp(Math.min(l, W - q), -14, 2) * ramp(Y, -16, -4)
  }
  wall(x - p.cs * w, z + p.sn * w, x + p.cs * w, z - p.sn * w, y, y + k, tex, { ...o, a: (o.a ?? 1) * v })
}

// A line of text that stays put on the screen, for counters. right is how far it is from the middle.
export const hud = (txt, c, top, h, a, right = 0) => {
  const d = 300
  const s = F / d
  const T = typeof txt == 'string' ? word(txt, c) : txt
  const K = h / T.height / s
  if (a > 0)
    stand(
      T,
      cam.x + sinYaw * d + (cosYaw * right) / s,
      cam.y + (horizonY - top) / s - T.height * K,
      cam.z + cosYaw * d - (sinYaw * right) / s,
      K,
      { key: c ? RAD + 44 : RAD + 46, a },
    )
}

export const say = (t, ts, txt, c, h, o = {}) => {
  const a =
    ramp(t, ts - (o.b || 3.2), ts - (o.b || 3.2) + 0.5) * (1 - ramp(t, ts + (o.e || 2.6), ts + (o.e || 2.6) + 0.5))
  if (a > 0) {
    const d = o.d ?? 170
    const n = wide ? 1 : 0.6
    sign(
      ts,
      typeof txt == 'string' ? word(txt, c) : txt,
      along(ts, HEIGHT) + ((horizonAt(ts) - (o.top || 12)) * (d + RAD)) / F - (h + (o.row || 0) * (h + 5)) * n,
      h,
      { key: RAD + 45, whole: 1, ...o, a: Math.ceil(a * 6) / 6 },
    )
  }
}
