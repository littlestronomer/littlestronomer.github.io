/* A small 3D camera for flat pixel drawings. The lens never changes, so nothing here can zoom: the camera only
   travels. */
export const RAD = 130
export const F = RAD * 2
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export const DEG = Math.PI / 180
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const ramp = (t, a, b) => clamp((t - a) / (b - a))
export const ease = (p) => p * p * (3 - 2 * p)

export const rand = (i, s = 1) => {
  const v = Math.sin(i * 127.1 + s * 31.7) * 43758.5
  return v - Math.floor(v)
}

export const canvas = (w, h, f) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const q = c.getContext('2d', { willReadFrequently: true })
  q.imageSmoothingEnabled = false
  f(q)
  return c
}

export const box = (q, c, x, y, w, h) => {
  q.fillStyle = c
  q.fillRect(x, y, w, h)
}

export const dither = (q, c, x, y, w, h, k) => {
  q.fillStyle = c
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      if (BAY[((y + j) & 3) * 4 + ((x + i) & 3)] < (typeof k == 'function' ? k(i / w, j / h) : k) * 16)
        q.fillRect(x + i, y + j, 1, 1)
}

const toPixel = (s) =>
  ((255 << 24) |
    (parseInt(s.slice(5, 7), 16) << 16) |
    (parseInt(s.slice(3, 5), 16) << 8) |
    parseInt(s.slice(1, 3), 16)) >>>
  0
const store = {}
export const once = (k, f) => store[k] || (store[k] = f())

export const mix = (a, b, p) =>
  once('m' + a + b + p, () => {
    const h = (c, i) => parseInt(c.slice(i, i + 2), 16)
    return (
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.round(h(a, i) + (h(b, i) - h(a, i)) * p)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  })

// Hermite through every key: speeds match on both sides of a key, so the camera never stops or kinks.
export function along(t, K) {
  let i = 0
  while (i < K.length - 2 && t > K[i + 1][0]) i++
  const a = K[i]
  const b = K[i + 1]
  const h = b[0] - a[0]
  const p = clamp((t - a[0]) / h)
  const o = K[i - 1]
  const n = K[i + 2]
  const m = (b[1] - a[1]) / h
  const m0 = o ? (b[1] - o[1]) / (b[0] - o[0]) : m
  const m1 = n ? (n[1] - a[1]) / (n[0] - a[0]) : m
  const q = p * p
  const r = q * p
  return (2 * r - 3 * q + 1) * a[1] + (r - 2 * q + p) * h * m0 + (3 * q - 2 * r) * b[1] + (r - q) * h * m1
}

export function word(txt, col, size = 48, edge = '#0b0a1a') {
  return once('w' + txt + col + size + edge, () =>
    canvas(10, 10, (q) => {
      const f = `${size}px 'Abides Pixel',monospace`
      const s = size > 30 ? 4 : 2
      q.font = f
      const w = Math.ceil(q.measureText(txt).width) + s + 4
      q.canvas.width = w
      q.canvas.height = size + 4
      q.font = f
      for (let i = s; i >= -1; i--)
        for (const [a, b] of i > 0
          ? [[i, i]]
          : [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ]) {
          q.fillStyle = edge
          q.fillText(txt, 2 + a, size * 0.84 + b)
        }
      q.fillStyle = col
      q.fillText(txt, 2, size * 0.84)
      const d = q.getImageData(0, 0, w, size + 4)
      for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0
      q.putImageData(d, 0, 0)
    }),
  )
}

/* What the camera sees now. Only this file changes these; everyone else reads them. */
export let g, W, H, wide, centerX, horizonY, cam, sinYaw, cosYaw, bend, bendFrom, items, groundImage, groundPixels, fog

export function beginFrame(ctx, w, h) {
  g = ctx
  W = w
  H = h
  wide = w > h
  // On a whole pixel, or the runner would shake by one in a window of odd width.
  centerX = Math.floor(w / 2)
  items = []
  g.imageSmoothingEnabled = false
}

// The camera hangs RAD behind the point z on the road, y high, and looks past it. eye is how far down the screen that
// point sits, and x how far it is beside the road's middle. There the road bends to the right, on a circle of radius
// 1 / k.
export function aim(z, y, yaw, eye, x = 0, k = 0) {
  bend = k
  bendFrom = z
  sinYaw = Math.sin(yaw)
  cosYaw = Math.cos(yaw)
  cam = { x: x - RAD * sinYaw, y, z: z - RAD * cosYaw }
  horizonY = Math.round(H * eye - (y - 46) * 2)
}

export const setFog = (c) => (fog = c)

// Everything queued by stand, wall and poly, drawn from the furthest to the nearest. At the same distance, the one
// queued last is on top. Without the rounding that would change from frame to frame.
const depth = (item) => Math.round(item[0] * 1e4)
export const drawItems = () => items.sort((a, b) => depth(b) - depth(a)).forEach((i) => i[1]())

export const toCamera = (x, z) => {
  const a = x - cam.x
  const b = z - cam.z
  return [a * cosYaw - b * sinYaw, a * sinYaw + b * cosYaw]
}

// Where a point of the road is, x beside its middle and z along it, when the road bends.
export const onRoad = (x, z) => {
  if (!bend) return [x, z]
  const a = (z - bendFrom) * bend
  const r = 1 / bend - x
  return [1 / bend - r * Math.cos(a), bendFrom + r * Math.sin(a)]
}

// And back: which point of the road is there.
const offRoad = (x, z) => {
  if (!bend) return [x, z]
  const r = 1 / bend - x
  const b = z - bendFrom
  return [1 / bend - Math.sqrt(r * r + b * b), bendFrom + Math.atan2(b, r) / bend]
}

// A flat drawing that always faces the lens. x, y and z are where its feet are.
export function stand(tex, x, y, z, k = 1, o = {}) {
  const [a, d] = toCamera(x, z)
  if (d < 14 || d > 1500) return
  const s = F / d
  const w = tex.width * k * s
  const h = tex.height * k * s
  const X = centerX + a * s - w / 2
  const Y = horizonY + (cam.y - y) * s - h
  if (X > W || X + w < 0 || Y > H || Y + h < 0) return
  const v = o.whole ? ramp(Math.min(X, W - X - w), -10, 3) * ramp(Y, -12, 0) : 1
  if (v <= 0) return
  items.push([
    o.key ?? d,
    () => {
      g.globalAlpha = v * (o.a ?? 1) * (o.far ? 1 : clamp((1500 - d) / 300))
      const l = Math.round(X)
      const t = Math.round(Y)
      const r = Math.max(1, Math.round(w))
      const b = Math.max(1, Math.round(h))
      if (o.flip) {
        g.save()
        g.translate(l + r, t)
        g.scale(-1, 1)
        g.drawImage(tex, 0, 0, r, b)
        g.restore()
      } else g.drawImage(tex, l, t, r, b)
      g.globalAlpha = 1
    },
  ])
}

// A flat drawing fixed in the world, seen in true perspective, one screen column at a time.
export function wall(x0, z0, x1, z1, y0, y1, tex, o = {}) {
  if ((o.a ?? 1) <= 0) return
  let [a, d] = toCamera(x0, z0)
  let [b, e] = toCamera(x1, z1)
  let p = 0
  let q = 1
  const N = 10
  if ((d < N && e < N) || (d > 1500 && e > 1500)) return
  if (d < N) {
    const k = (N - d) / (e - d)
    a += (b - a) * k
    p = k
    d = N
  } else if (e < N) {
    const k = (N - d) / (e - d)
    b = a + (b - a) * k
    q = k
    e = N
  }
  const A = centerX + (a * F) / d
  const Z = centerX + (b * F) / e
  const l = Math.max(0, Math.ceil(Math.min(A, Z) - 0.5))
  const r = Math.min(W, Math.ceil(Math.max(A, Z) - 0.5))
  if (r <= l) return
  items.push([
    o.key ?? (d + e) / 2 + (o.back || 0),
    () => {
      const w = tex.width
      const h = tex.height
      const al = o.a ?? 1
      if (w == 1 && !o.fog) {
        // One color, such as a streak of light: columns of the same height are drawn as one piece.
        g.globalAlpha = al
        let from = l
        let top
        let foot
        for (let x = l; x <= r; x++) {
          const i = 1 / d + ((1 / e - 1 / d) * (x + 0.5 - A)) / (Z - A)
          const t = Math.round(horizonY + (cam.y - y1) * F * i)
          const m = Math.round(horizonY + (cam.y - y0) * F * i)
          if (x > l && (x == r || t != top || m != foot)) {
            g.drawImage(tex, 0, 0, 1, h, from, top, x - from, Math.max(1, foot - top))
            from = x
          }
          top = t
          foot = m
        }
        g.globalAlpha = 1
        return
      }
      for (let x = l; x < r; x++) {
        const k = (x + 0.5 - A) / (Z - A)
        const i = 1 / d + (1 / e - 1 / d) * k
        const u = (p / d + (q / e - p / d) * k) / i
        const t = Math.round(horizonY + (cam.y - y1) * F * i)
        const m = Math.round(horizonY + (cam.y - y0) * F * i)
        g.globalAlpha = al
        g.drawImage(tex, clamp(Math.floor(u * w), 0, w - 1), 0, 1, h, x, t, 1, Math.max(1, m - t))
        if (o.fog) {
          const f = Math.floor(clamp(0.92 / i / o.fog - 0.12, 0, 0.92) * 8) / 8
          if (f > 0) {
            g.globalAlpha = f
            g.fillStyle = fog
            g.fillRect(x, t, 1, m - t)
          }
        }
      }
      g.globalAlpha = 1
    },
  ])
}

// A flat colored face in the world, clipped where it passes the lens.
export function poly(P, c, o = {}) {
  let a = P.map(([x, y, z]) => [...toCamera(x, z), y])
  let out = []
  const N = 10
  for (let i = 0; i < a.length; i++) {
    const p = a[i]
    const q = a[(i + 1) % a.length]
    if (p[1] >= N) out.push(p)
    if (p[1] >= N != q[1] >= N) {
      const k = (N - p[1]) / (q[1] - p[1])
      out.push([p[0] + (q[0] - p[0]) * k, N, p[2] + (q[2] - p[2]) * k])
    }
  }
  if (out.length < 3) return
  const d = out.reduce((s, p) => s + p[1], 0) / out.length
  if (d > 1600 && !o.nofog) return
  const S = out.map(([x, z, y]) => [Math.round(centerX + (x * F) / z), Math.round(horizonY + ((cam.y - y) * F) / z)])
  if (S.every((p) => p[0] < 0) || S.every((p) => p[0] > W) || S.every((p) => p[1] < 0) || S.every((p) => p[1] > H))
    return
  const f = o.nofog ? 0 : Math.floor(clamp(d / 1150 - 0.15, 0, 0.9) * 8) / 8
  items.push([
    o.key ?? d,
    () => {
      g.globalAlpha = o.a ?? 1
      g.fillStyle = f ? mix(c, fog, f) : c
      g.beginPath()
      S.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)))
      g.fill()
      g.globalAlpha = 1
    },
  ])
}

export function block(x0, x1, z0, z1, y0, y1, [top, face, side], o = {}) {
  const [cx, cz] = offRoad(cam.x, cam.z)
  const at = (x, y, z) => {
    const [a, b] = onRoad(x, z)
    return [a, y, b]
  }
  const [, d] = toCamera(...onRoad((x0 + x1) / 2, clamp(cz + cosYaw * 150, z0, z1)))
  const k = (i) => ({ ...o, key: (o.key ?? d) - i * 0.01 })
  const z = cz < z0 ? z0 : cz > z1 ? z1 : null
  const x = cx < x0 ? x0 : cx > x1 ? x1 : null
  if (x != null)
    poly(
      [
        at(x, y0, z0),
        at(x, y0, z1),
        at(x, y1, z1),
        at(x, y1, z0),
      ],
      side,
      k(0),
    )
  if (z != null)
    poly(
      [
        at(x0, y0, z),
        at(x1, y0, z),
        at(x1, y1, z),
        at(x0, y1, z),
      ],
      face,
      k(1),
    )
  if (cam.y > y1)
    poly(
      [
        at(x0, y1, z0),
        at(x1, y1, z0),
        at(x1, y1, z1),
        at(x0, y1, z1),
      ],
      top,
      k(2),
    )
}

// A line that runs along the road at height fn(z).
export function ribbon(fn, x, z0, z1, c, o = {}) {
  const st = o.st || 16
  const w = o.w || 2.4
  const on = o.on || 0 // how far along the road the whole curve has moved
  const from = cam.z - on
  for (
    let z = Math.max(Math.ceil(z0 / st) * st, Math.floor((from - 1250) / st) * st);
    z < Math.min(z1, from + 1250);
    z += st
  ) {
    const e = Math.min(z + st, z1)
    const a = fn(z)
    const b = fn(e)
    const p = z + on
    const q = e + on
    const k = typeof c == 'function' ? c(z) : c
    poly(
      [
        [x, a - w, p],
        [x, b - w, q],
        [x, b + w, q],
        [x, a + w, p],
      ],
      k,
      o,
    )
    poly(
      [
        [x - w, a + w, p],
        [x - w, b + w, q],
        [x + w, b + w, q],
        [x + w, a + w, p],
      ],
      k,
      o,
    )
    if (o.fill)
      poly(
        [
          [x, 0, p],
          [x, 0, q],
          [x, b, q],
          [x, a, p],
        ],
        k,
        { ...o, a: 0.16 },
      )
  }
}

// How a drawing looks when it rushes past: every pixel is smeared out over the next ones, `across` and `down` of them.
// What goes out on one side comes in on the other.
export const smeared = (T, across, down = 0) => {
  const { width: w, height: h } = T
  return canvas(w, h, (q) => {
    const n = Math.max(1, (across + down) >> 1)
    for (let i = 0; i < n; i++) {
      const x = Math.round((across * i) / n)
      const y = Math.round((down * i) / n)
      q.globalAlpha = 1 / (i + 1)
      q.drawImage(T, x, y)
      if (x) q.drawImage(T, x - w, y)
      if (y) q.drawImage(T, x, y - h)
    }
  })
}

// A piece of floor, 512 across and 256 along the road. Most are drawn half as long, and come twice.
export const floorTex = (f, long, smear = 0) => {
  const piece = canvas(512, long, f)
  const T = canvas(512, 256, (q) => {
    for (let y = 0; y < 256; y += long) q.drawImage(piece, 0, y)
  })
  const c = smeared(T, 0, smear).getContext('2d').getImageData(0, 0, 512, 256)
  return new Uint32Array(c.data.buffer)
}

// The ground, pixel by pixel. zones = where each floor starts; spot = a circle of another floor.
export function ground(zones, floors, spot) {
  const y0 = Math.max(0, Math.ceil(horizonY + 1))
  const h = H - y0
  if (h <= 0) return
  if (!groundImage || groundImage.width != W || groundImage.height != h) {
    groundImage = g.createImageData(W, h)
    groundPixels = new Uint32Array(groundImage.data.buffer)
  }
  const f = toPixel(fog)
  const n = zones.length
  const rr = spot ? spot.r : 0
  const r2 = rr * rr
  let o = 0
  for (let r = 0; r < h; r++) {
    const d = (cam.y * F) / (y0 + r - horizonY + 0.5)
    const s = d / F
    const dx = s * cosYaw
    const dz = -s * sinYaw
    const fg = (d / 820) * 16 - 2
    const row = ((y0 + r) & 3) * 4
    const x = cam.x + d * sinYaw - centerX * dx
    const z = cam.z + d * cosYaw - centerX * dz
    if (fg > 17) {
      groundPixels.fill(f, o, o + W)
      o += W
      continue
    }
    // In a bend, the place on the road is worked out for every sixteenth pixel. In between, straight is close enough.
    let [u, v] = offRoad(x, z)
    let du = dx
    let dv = dz
    for (let i = 0; i < W; i++, u += du, v += dv) {
      if (bend && !(i & 15)) {
        const [p, q] = offRoad(x + dx * (i + 16), z + dz * (i + 16))
        du = (p - u) / 16
        dv = (q - v) / 16
      }
      const b = BAY[row + (i & 3)]
      if (fg > b + 1) {
        groundPixels[o++] = f
        continue
      }
      const e = v + (b - 8) * 5
      const k = ((v & 255) << 9) | ((u + 256) & 511)
      let j = n - 1
      while (j && e < zones[j]) j--
      if (rr > 0) {
        const q = v - spot.z
        if (u * u + q * q < r2 + (b - 8) * rr * 3) j = spot.f
      }
      groundPixels[o++] = floors[j][k]
    }
  }
  g.putImageData(groundImage, 0, y0)
}

const PANO_W = Math.round(6.2832 * F)

export function panorama(C, o = {}) {
  return canvas(PANO_W, 240, (q) => {
    const d = q.createImageData(PANO_W, 240)
    const a = new Uint32Array(d.data.buffer)
    const K = C.map(toPixel)
    for (let y = 0; y < 240; y++) {
      const v = (y / 240) * 4
      const i = Math.min(3, Math.floor(v))
      const f = (v - i) * 16
      for (let x = 0; x < PANO_W; x++) a[y * PANO_W + x] = f > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? K[i + 1] : K[i]
    }
    q.putImageData(d, 0, 0)
    if (o.stars)
      for (let i = 0; i < o.stars; i++) {
        const x = rand(i) * PANO_W
        const y = rand(i + 400) * 180
        if (i % 14) box(q, i % 5 ? '#8f8ad0' : '#ffe7a3', x, y, 1, 1)
        else {
          box(q, '#ffe7a3', x - 2, y, 5, 1)
          box(q, '#ffe7a3', x, y - 2, 1, 5)
        }
      }
    if (o.sun) {
      const [x, y, r, c, e] = o.sun
      const X = x * PANO_W
      for (let k = 0; k < 2; k++)
        dither(
          q,
          c,
          Math.round(X - r * (1.9 - k * 0.4)),
          Math.round(y - r * (1.9 - k * 0.4)),
          Math.round(r * (3.8 - k * 0.8)),
          Math.round(r * (3.8 - k * 0.8)),
          (a, b) => (Math.hypot(a - 0.5, b - 0.5) < 0.5 ? 0.12 + k * 0.12 : 0),
        )
      for (let j = -r; j < r; j++) {
        const w = Math.sqrt(r * r - j * j)
        box(q, c, X - w, y + j, w * 2, 1)
        box(q, e, X + w * 0.62, y + j, w * 0.38, 1)
      }
      for (const [a, b, s] of [
        [-0.4, -0.3, 0.24], [-0.5, 0.2, 0.14], [0.1, -0.6, 0.14], [0.15, 0.35, 0.2],
      ])
        box(q, e, X + a * r, y + b * r, s * r * 1.4, s * r)
    }
    if (o.clouds)
      for (let i = 0; i < 26; i++) {
        const x = rand(i + 3) * PANO_W
        const y = 40 + rand(i + 8) * 130
        const w = 40 + rand(i) * 120
        box(q, o.clouds[i % 2], x, y, w, 2 + rand(i + 1) * 3)
        box(q, o.clouds[i % 2], x + w * 0.2, y - 2, w * 0.5, 2)
      }
    for (let l = 0; l < 2; l++) {
      const c = o.land[l]
      if (o.hills)
        for (let x = 0; x < PANO_W; x += 4) {
          const p = (x / PANO_W) * 6.2832
          const h =
            (l ? 16 : 34) +
            (l ? 7 : 15) * Math.sin(p * (l ? 7 : 5) + l) +
            (l ? 4 : 8) * Math.sin(p * (l ? 17 : 13) + 2 * l)
          box(q, c, x, 240 - h, 4, h)
        }
      else
        for (let i = 0; i < 90; i++) {
          const h = (l ? 18 : 38) + rand(i + l * 99) * (l ? 36 : 58)
          const x = (i * PANO_W) / 90 + l * 8
          box(q, c, x, 240 - h, PANO_W / 90 + 2, h)
          if (o.lit && l)
            for (let k = 0; k < 8; k++)
              if (rand(i * 9 + k) > 0.6) box(q, o.lit, x + 3 + (k % 2) * 7, 240 - h + 6 + (k >> 1) * 8, 2, 3)
        }
    }
  })
}

export function drawSky(P, a, yaw) {
  if (a <= 0) return
  const off = (((yaw * F) % PANO_W) + PANO_W) % PANO_W
  g.globalAlpha = a
  for (const x of [-off, PANO_W - off, -PANO_W - off]) {
    const l = Math.round(centerX + x)
    if (l < W && l + PANO_W > 0) g.drawImage(P, l, horizonY - 239)
  }
  // In a tall window the sky goes on above the drawing, in the color of its top row.
  if (horizonY > 239) g.drawImage(P, 0, 0, 1, 1, 0, 0, W, horizonY - 239)
  g.globalAlpha = 1
}

export const flash = (a) => {
  g.globalAlpha = a
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
}
