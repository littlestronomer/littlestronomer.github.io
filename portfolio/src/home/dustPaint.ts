import { Pixels, bayer, clearPlot, mix, rgb, type Rgb } from './pixels'
import { seededRandom } from './tinyNet'

// Paints the place where stars are born that the page ends in, as telescope photographs show such places: blue gas, and
// in front of it dark clouds of dust whose edges glow where the light of young stars hits them. The clouds stand high at
// both sides of the page and low in the middle. They leave room under every constellation there and put dark ground
// behind the words of the footer.
//
// The clouds are not drawn by hand. For every pixel a sum of smooth noise says how thick the dust is there. Where it is
// more than nothing there is cloud, and the less there is of it the brighter it glows. When the noise is moved along
// the clouds roll and change their shape, but never beyond the room their outline leaves them.
//
// Painting takes a moment, so this is done once, and dustLive.ts paints the same clouds again and again on the graphics
// card, to make them move. The two have to agree: whoever changes a formula here changes it there too. Nothing here
// knows about scrolling; starDust.ts does.

/** Where everything is once the page is scrolled to its end, in screen pixels. Heights are measured up from the bottom of the window. */
export type DustView = {
  width: number
  height: number
  /** One pixel of the picture is this many screen pixels. */
  scale: number
  /** How much room there is beside the page. */
  margin: number
  /** Where the footer begins: about there the dust begins in the middle of the page. */
  ground: number
  /** The words of the footer, which need dark dust behind them. */
  words: { top: number; left: number; right: number }
  /** Stars and names the dust has to stay under. */
  spots: { x: number; up: number }[]
}

export const GAS = ['#100f2b', '#11153a', '#14204c', '#183062', '#1f447c', '#2c5f98'].map(rgb)
/** The dust from dark to lit: that of the far clouds, and of the near ones. */
const FAR_DUST = ['#14132f', '#1c183c', '#2b2047', '#432b50', '#664058', '#8f5c58'].map(rgb)
const NEAR_DUST = ['#120c24', '#1d112b', '#331a35', '#582b3a', '#8f503d', '#cb8a4d', '#f4ca88'].map(rgb)
/** Dust so thin that the gas shows through it. */
export const HAZE = rgb('#9a5a5c')

/**
 * The two rows of clouds. `beside` is how high they stand at the left and at the right of the page, as a share of the
 * window, and on a narrow screen. `below` is how far under a star or a name they stay and `lower` how far under the top
 * of the footer they begin in the middle, both in screen pixels. Only the near ones have to reach up behind the words of
 * the footer. `seed` and `texture` pick their shapes, and `wind` is how fast and to which side they roll.
 */
const FAR = {
  beside: [0.38, 0.44],
  narrow: [0.14, 0.22],
  below: 50,
  lower: 9,
  behindWords: false,
  seed: 11,
  texture: 21,
  wind: -0.3,
  colors: FAR_DUST,
}
const NEAR: typeof FAR = {
  beside: [0.4, 0.28],
  narrow: [0.16, 0.1],
  below: 66,
  lower: 27,
  behindWords: true,
  seed: 4,
  texture: 4,
  wind: 0.5,
  colors: NEAR_DUST,
}
/**
 * How far a cloud can swell out of its outline: beside the page, as a share of the window, and in the middle and under a
 * star or a name in screen pixels.
 */
const SWELL = { beside: 0.12, middle: 30, underSpot: 23 }
/** Bigger numbers make smaller clouds. */
const GRAIN = 5
/** On a screen narrower than this there is no room for clouds beside the page. */
const NARROW = 720

/** The young stars: how far into the room beside the page, from which side, and how far above the clouds. */
const YOUNG_STARS = [
  { side: 'left', into: 0.72, up: 0.17, size: 9, color: rgb('#cfe4ff') },
  { side: 'right', into: 0.62, up: 0.24, size: 11, color: rgb('#cfe4ff') },
  { side: 'left', into: 0.24, up: 0.34, size: 6, color: rgb('#ffd9a0') },
  { side: 'right', into: 0.2, up: 0.13, size: 6, color: rgb('#ffd9a0') },
]

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
/** From 0 to 1 with a soft start and a soft end. */
const ease = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value))

// ---- Noise ----

export const GRID = 128
/** The same clouds every time. 1995 is the year of the first famous photograph of such a place. */
const random = seededRandom(1995)
export const grid = Float32Array.from({ length: GRID * GRID }, () => random())

/** Smooth noise from 0 to 1 that changes over a distance of about 1. */
export function noise(x: number, y: number) {
  const left = Math.floor(x)
  const top = Math.floor(y)
  const across = x - left
  const down = y - top
  const u = across * across * (3 - 2 * across)
  const v = down * down * (3 - 2 * down)
  // The grid repeats, and its size is a power of two, so & keeps the place inside it.
  const above = (top & (GRID - 1)) * GRID
  const below = ((top + 1) & (GRID - 1)) * GRID
  const a = left & (GRID - 1)
  const b = (left + 1) & (GRID - 1)
  return (
    (grid[above + a] * (1 - u) + grid[above + b] * u) * (1 - v) + (grid[below + a] * (1 - u) + grid[below + b] * u) * v
  )
}

/** Noise with ever finer detail in it, like gas. */
const wisps = (x: number, y: number) =>
  0.5 * noise(x, y) + 0.27 * noise(x * 2.1, y * 2.1) + 0.15 * noise(x * 4.3, y * 4.3) + 0.08 * noise(x * 9, y * 9)

/** Round billows, as in a rain cloud: only the folds between them are sharp. The other way round it would look like rock. */
const billows = (x: number, y: number) =>
  0.58 * Math.abs(noise(x, y) * 2 - 1) +
  0.28 * Math.abs(noise(x * 2.1 + 5, y * 2.1) * 2 - 1) +
  0.14 * Math.abs(noise(x * 4.4, y * 4.4 + 9) * 2 - 1)

/** Picks a color for a brightness from 0 to 1, with a dither between one color and the next. */
function tone(colors: Rgb[], brightness: number, x: number, y: number) {
  const place = clamp(brightness) * (colors.length - 1)
  return colors[Math.min(colors.length - 1, Math.floor(place) + (place % 1 > bayer(x, y) ? 1 : 0))]
}

// ---- Shapes, in pixels of the picture ----

type Sheet = {
  W: number
  H: number
  /** Turns pixels into the distance noise is measured in. */
  grain: number
  view: DustView
}

/** A row of clouds: for each column where it begins, and how far its billows can swell out of that line. */
export type Row = { top: Float32Array; swell: Float32Array; texture: number; wind: number; colors: Rgb[] }

function rowOf({ W, H, grain, view }: Sheet, clouds: typeof FAR): Row {
  const { scale, words } = view
  const [left, right] = view.width < NARROW ? clouds.narrow : clouds.beside
  const room = Math.max(view.margin / scale, W * 0.09)
  const ground = H - (view.ground - clouds.lower) / scale
  const spots = view.spots.map((spot) => ({ x: spot.x / scale, y: H - spot.up / scale }))
  /** A soft hill around a column. */
  const hill = (x: number, middle: number, reach: number) => ease(1 - Math.abs(x - middle) / reach)

  const swell = new Float32Array(W)
  const top = new Float32Array(W)
  for (let x = 0; x < W; x++) {
    const height = left * hill(x, room * 0.1, room * 1.7) + right * hill(x, W - room * 0.22, room * 1.6)
    const uneven =
      0.7 * noise(x * grain * 1.7 + clouds.seed * 3, clouds.seed * 1.8) +
      0.3 * noise(x * grain * 4 + clouds.seed, clouds.seed * 2.7) -
      0.5
    let y = ground - height * H - uneven * H * (0.08 + 0.3 * clamp(height * 3))
    let out = SWELL.middle / scale + (SWELL.beside * H - SWELL.middle / scale) * ease(height * 5)
    // Under a star or a name the clouds keep away, and the farther beside it the less.
    for (const spot of spots) {
      const beside = Math.max(0, Math.abs(x - spot.x) - 6)
      out = Math.min(out, SWELL.underSpot / scale + beside * 0.55)
      y = Math.max(y, spot.y + clouds.below / scale - beside * 1.5)
    }
    if (clouds.behindWords) {
      // The bright edge of the dust is above the words, even where a billow makes it dip.
      const aside = Math.max(words.left / scale - x, x - words.right / scale, 0)
      y = Math.min(y, H - (words.top + 8) / scale - out * 0.8 + aside * 1.5)
    }
    swell[x] = out
    top[x] = y
  }
  return { top, swell, texture: clouds.texture, wind: clouds.wind, colors: clouds.colors }
}

/** How a row of clouds is made up at each place once it has rolled so far. */
function dustOf({ grain }: Sheet, { top, swell, texture, wind }: Row, roll: number) {
  const size = grain * 1.75
  /** How far the dust is pushed about at a place. */
  const bend = (x: number, y: number) =>
    wisps(x * grain * 0.9 + texture + roll * 0.3, y * grain * 0.9 + texture + roll * 0.22)
  /** How thick it is there. Below 0 there is none. */
  const thickness = (x: number, y: number, pushed: number) => {
    // The noise is turned a little, so that no edge runs along the rows of pixels.
    const across = (x * 0.83 + y * 0.6) * size + pushed * 1.3 + texture + roll * wind
    const down = (y * 0.88 - x * 0.55) * size + pushed * 1.1 + texture - roll * wind * 0.66
    return (y - top[x]) / swell[x] + (billows(across, down) - 0.3) * 2.6
  }
  return { bend, thickness }
}

/** Where the light of the gas ends: it spreads far, so it follows the upper edge of the dust only roughly. */
function glowOf(edge: Float32Array) {
  const last = edge.length - 1
  const step = Math.round(edge.length / 60)
  return edge.map((_, x) => {
    let sum = 0
    for (let i = -6; i <= 6; i++) sum += edge[clamp(x + i * step, 0, last)]
    return sum / 13
  })
}

// ---- Painting ----

function paintDust(sheet: Sheet, row: Row, roll: number) {
  const { W, H, view } = sheet
  const { top, swell, colors } = row
  const { bend, thickness } = dustOf(sheet, row, roll)
  const px = new Pixels(W, H)
  const { scale } = view
  const words = { top: H - view.words.top / scale, left: view.words.left / scale, right: view.words.right / scale }
  /** Behind the words of the footer the dust is darker, so that they are easy to read. */
  const light = (x: number, y: number) => {
    const across = ease(1 - Math.max(words.left - x, x - words.right, 0) / (H * 0.12))
    return 1 - 0.62 * across * ease((y - words.top + 34 / scale) / (26 / scale))
  }
  for (let x = 0; x < W; x++) {
    // The light comes from above and from the middle of the window.
    const towardLight = clamp(x + Math.round(3 * clamp((W / 2 - x) / (W * 0.12), -1, 1)), 0, W - 1)
    for (let y = Math.max(0, Math.floor(top[x] - swell[x] * 2)); y < H; y++) {
      const pushed = bend(x, y)
      const thick = thickness(x, y, pushed)
      if (thick <= 0) continue
      // A side is lit when there is less dust a little nearer to the light.
      const facing = clamp((thick - thickness(towardLight, y - 4, pushed)) * 1.15 + 0.1)
      const edge = Math.exp(-thick * 3.4)
      const folds = Math.exp(-thick * 0.62) * facing
      px.set(x, y, tone(colors, (0.1 + edge * 0.5 + folds * 0.95) * light(x, y), x, y))
    }
  }
  return px
}

/** Blue gas, brightest near the dust. Higher up it thins out and the night sky shows. */
function paintGas({ W, H, grain }: Sheet, glow: Float32Array, roll: number) {
  const px = new Pixels(W, H)
  const { data } = px.image
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const above = Math.max(0, glow[x] - y) / H
      const bend = wisps(x * grain * 0.6 + 7 + roll * 0.3, y * grain * 0.6 + 33 + roll * 0.5)
      const wisp = wisps(x * grain * 0.55 + bend * 2.2 + 50, y * grain * 0.85 + bend * 1.4 + 50 + roll * 0.5)
      const cover = clamp(Math.exp(-above * 2.9) * 1.25 + (wisp - 0.5) * 0.5) * ease(y / (H * 0.3))
      // In ten steps, with a dither between one and the next.
      const alpha = Math.min(1, Math.floor(cover * 10 + bayer(x + 1, y + 3)) / 10)
      if (alpha <= 0) continue
      const color = tone(GAS, Math.exp(-above * 2.6) * 0.98 * clamp(wisp * 2.3 - 0.4), x, y)
      // The light blows dust off the clouds, in threads that lean away from the middle.
      const lean = (x / W - 0.5) * 2.4 * y * grain * 1.5
      const thread = noise(x * grain * 4.2 + lean, y * grain * 0.9 + bend * 2 + roll * 1.6)
      const warm = Math.floor(Math.exp(-above * 9) * clamp(thread * 1.5 - 0.25) * 5.6 + bayer(x + 2, y + 1)) / 9
      px.set(x, y, warm > 0 ? mix(color, HAZE, warm) : color)
      data[(y * W + x) * 4 + 3] = alpha * 255
    }
  }
  return px
}

/** A star on a small picture of its own, and where that lies. */
export type YoungStar = { picture: Pixels; left: number; top: number }

/** Young stars over the clouds, with the long spikes a telescope's mirror gives them. They need room beside the page. */
function paintYoungStars({ W, H, view }: Sheet, edge: Float32Array): YoungStar[] {
  const room = view.margin / view.scale
  if (room < 30) return []
  return YOUNG_STARS.map(({ side, into, up, size, color }) => {
    const x = Math.round(side === 'left' ? room * into : W - room * into)
    const y = Math.round(edge[x] - up * H)
    const picture = new Pixels(size * 2 + 1, size * 2 + 1)
    const plot = clearPlot(picture)
    for (let i = -size; i <= size; i++) {
      const alpha = (1 - Math.abs(i) / (size + 1)) ** 1.4
      plot(size + i, size, color, alpha * 0.8)
      plot(size, size + i, color, alpha * 0.8)
      if (Math.abs(i) >= size * 0.62) continue
      plot(size + i, size + i, color, alpha * 0.45)
      plot(size + i, size - i, color, alpha * 0.45)
    }
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) plot(size + dx, size + dy, [255, 255, 255], dx && dy ? 0.55 : 1)
    }
    return { picture, left: x - size, top: y - size }
  })
}

/** Everything the end of the page is painted from. */
export type DustScene = Sheet & {
  far: Row
  near: Row
  /** For each column the height the light of the gas spreads from. */
  glow: Float32Array
  youngStars: YoungStar[]
  /**
   * Paint the three pictures, from back to front: the gas, the far clouds and the near ones, each as it is once it has
   * rolled so far. There is one function for each, because painting takes a moment.
   */
  paint: ((roll: number) => Pixels)[]
  /** Whether a row of clouds, once it has rolled so far, has dust at a place. */
  covers: (row: Row, x: number, y: number, roll: number) => boolean
}

export function dustScene(view: DustView): DustScene {
  const W = Math.ceil(view.width / view.scale)
  const H = Math.ceil(view.height / view.scale)
  const sheet: Sheet = { W, H, grain: GRAIN / H, view }
  const far = rowOf(sheet, FAR)
  const near = rowOf(sheet, NEAR)
  const edge = far.top.map((y, x) => Math.min(y, near.top[x]))
  const glow = glowOf(edge)
  return {
    ...sheet,
    far,
    near,
    glow,
    youngStars: paintYoungStars(sheet, edge),
    paint: [
      (roll) => paintGas(sheet, glow, roll),
      (roll) => paintDust(sheet, far, roll),
      (roll) => paintDust(sheet, near, roll),
    ],
    covers: (row, x, y, roll) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return false
      const { bend, thickness } = dustOf(sheet, row, roll)
      return thickness(x, y, bend(x, y)) > 0
    },
  }
}
