import { createLiveDust } from './dustLive'
import { dustScene, type DustScene, type DustView } from './dustPaint'
import { createSparks } from './dustSparks'
import { whileVisible, type Pixels } from './pixels'

// The clouds of star dust the page ends in. Most of the page has the plain night sky. Over the last stretch of scrolling
// a glow comes up from below, then the far clouds rise, and then the near ones, faster, until at the end of the page they
// stand around the northern constellations. While they can be seen they move a little: the clouds roll, slow waves of
// light pass over them, the young stars above them breathe, and sparks come off them. This file decides when to paint
// them and where they are. dustPaint.ts paints them once, which is also how they stay with reduced motion or without a
// graphics card. dustLive.ts paints them again and again, and dustSparks.ts draws the sparks. The sky they belong to
// tells them how the page lies and how far it is scrolled (see skyBackground.ts).

/** The clouds begin to rise so many windows before the end of the page, or after so much of a short page. */
const START = { windows: 1.2, ofPage: 0.08 }
/** The near clouds wait until this share of that stretch is left. */
const NEAR_START = 0.72
/** The glow rises this share of the way the far clouds do. */
const GLOW_RISE = 0.55
/** While the page loads its height changes a few times, so wait until it has rested this long. */
const REST_MS = 90
/** On a window at least this tall one pixel of the clouds is four screen pixels, otherwise two. */
const TALL = 1400
/** A picture is good for a window this much taller or lower. On phones the address bar comes and goes. */
const SPARE_HEIGHT = 0.15

/** How fast the clouds roll. At 1 the near ones would roll on by one billow every two seconds. */
const ROLL_SPEED = 0.014
/** How much the waves of light change the light on the near clouds and on the far ones, from 0 to 1. */
const LIGHT = { near: 0.7, far: 0.56 }
/** The waves and the breath of the young stars start from nothing and reach their full strength in so many seconds. */
const LIGHT_IN = 4
/** How much of its light a young star loses as it breathes, and how long one breath takes. */
const BREATH = { depth: 0.4, ms: 12000 }
/** How many times a second the sparks move, and how long a painting of the clouds stays. */
const SPARKS_FPS = 20
const PAINTING_MS = 96
/** The graphics card is made ready this long after the first painting. */
const WARM_UP_MS = 150
/** If one round of painting takes longer than this so many times more often than not, the clouds stay as they are. */
const TOO_SLOW = { ms: 25, times: 10 }

/** How the end of the page lies, in screen pixels. */
export type PageEnd = Omit<DustView, 'scale'>

/** How far from the end of the page a layer begins to rise, and how far it has to rise from there. */
type Rise = { from: number; by: number }

/** How far up from its bottom edge a picture has anything on it, in its own pixels. */
function heightOf({ image, width, height }: Pixels) {
  for (let k = 3; k < image.data.length; k += 4) if (image.data[k]) return height - Math.floor(k / 4 / width)
  return 0
}

/**
 * Looks after four canvases, which CSS puts at the bottom of the window: the gas, the far clouds, the near ones and the
 * sparks. Without `moving` they are fastened to the end of the page instead, and there are no sparks.
 */
export function createDust(canvases: HTMLCanvasElement[], moving: boolean) {
  const [gas, , , sparksCanvas] = canvases
  let end: PageEnd | null = null
  /** How far the whole page can scroll. */
  let travel = 0
  let painted: { scene: DustScene; heights: number[] } | null = null
  let rises: Rise[] = []
  /** How far each layer now is below its place at the end of the page, in screen pixels. */
  let shifts: number[] = []
  /** How far the page still has to scroll. */
  let left = 0
  let waiting = 0

  const sparks = createSparks(sparksCanvas)
  /** The pictures of the young stars, kept on canvases so that they can be stamped. */
  let starSheets: HTMLCanvasElement[] = []
  let live: ReturnType<typeof createLiveDust> = null
  /** Whether the graphics card is ready, or there is none to wait for. */
  let warm = !moving
  let warming = 0
  /** How far the clouds have rolled, and for how many seconds they have moved. */
  let roll = 0
  let age = 0
  /** When they were last painted, and when the page was last scrolled. */
  let paintedAt = 0
  let scrolledAt = 0
  let slowTimes = 0

  /** How far the light has come on, from 0 to 1. */
  const strength = () => Math.min(1, age / LIGHT_IN)

  const scaleFor = ({ height }: PageEnd) => (height >= TALL ? 4 : 2)

  /** Whether the pictures there are still fit the page. */
  const fits = (next: PageEnd) => {
    if (!painted) return false
    const { view } = painted.scene
    const near = (a: number, b: number) => Math.abs(a - b) < 4
    return (
      view.scale === scaleFor(next) &&
      Math.abs(next.height / view.height - 1) < SPARE_HEIGHT &&
      view.width === next.width &&
      near(view.margin, next.margin) &&
      near(view.ground, next.ground) &&
      near(view.words.top, next.words.top) &&
      near(view.words.left, next.words.left) &&
      view.spots.length === next.spots.length &&
      view.spots.every((spot, i) => near(spot.x, next.spots[i].x) && near(spot.up, next.spots[i].up))
    )
  }
  /** Works out when each layer rises. Out of sight at first, and unless the page is very short none outruns it. */
  const plan = () => {
    if (!end || !painted) return
    const [, far, near] = painted.heights
    const start = Math.max(1, Math.min(end.height * START.windows, travel * (1 - START.ofPage)))
    const whole = Math.max(1, travel)
    rises = [
      { from: start, by: far * GLOW_RISE },
      { from: Math.min(whole, Math.max(start, far)), by: far },
      { from: Math.min(whole, Math.max(start * NEAR_START, near)), by: near },
    ]
    // The sparks go with the clouds they come from.
    rises.push(rises[2])
  }

  /** Stamps the young stars onto the gas. */
  const showYoungStars = ({ youngStars }: DustScene, now: number) => {
    const pen = gas.getContext('2d')
    if (!pen) return
    youngStars.forEach(({ picture, left, top }, i) => {
      const breath = 0.5 + 0.5 * Math.cos((now / BREATH.ms) * 2 * Math.PI + i * 2.4)
      const sheet = starSheets[i] ?? (starSheets[i] = document.createElement('canvas'))
      if (sheet.width !== picture.width) picture.show(sheet)
      // In a few steps, as the rest of the picture has only a few colors.
      pen.globalAlpha = 1 - BREATH.depth * strength() * (1 - Math.round(breath * 8) / 8)
      pen.drawImage(sheet, left, top)
    })
    pen.globalAlpha = 1
  }

  const paint = () => {
    if (!end) return
    const scene = dustScene({ ...end, scale: scaleFor(end) })
    const { paint: work, view } = scene
    const pictures: Pixels[] = []
    // Each picture takes a turn of its own, so that nothing else on the page has to wait long.
    const next = () => {
      if (pictures.length < work.length) {
        pictures.push(work[pictures.length](roll))
        waiting = window.setTimeout(next)
        return
      }
      starSheets = []
      painted = { scene, heights: pictures.map((picture) => heightOf(picture) * view.scale) }
      pictures.forEach((picture, i) => picture.show(canvases[i]))
      showYoungStars(scene, performance.now())
      sparks.fit(scene)
      for (const { style } of canvases) {
        style.width = `${scene.W * view.scale}px`
        style.height = `${scene.H * view.scale}px`
      }
      plan()
      show()
      if (!warm && !warming) warming = window.setTimeout(warmUp, WARM_UP_MS)
    }
    next()
  }

  /** Gets the graphics card ready while nobody sees the clouds yet, and looks again later while it is not. */
  const warmUp = () => {
    live ??= createLiveDust()
    warm = !live || !painted || live.warmUp(painted.scene)
    if (!warm) warming = window.setTimeout(warmUp, WARM_UP_MS)
  }

  /** Paints the clouds as they are by now, if there is a graphics card for it. */
  const paintAgain = (scene: DustScene, now: number) => {
    // Scrolling comes first, and until the clouds have come to rest nobody sees that they do not roll.
    if (!live || !warm || now - paintedAt < PAINTING_MS || now - scrolledAt < PAINTING_MS) return
    const passed = Math.min(0.2, (now - paintedAt) / 1000)
    paintedAt = now
    age += passed
    roll += passed * ROLL_SPEED
    const begun = performance.now()
    for (const [layer, light] of [0, LIGHT.far, LIGHT.near].entries()) {
      if (left >= rises[layer].from) continue
      const picture = live.paint(scene, layer, { roll, time: age, light: light * strength() })
      const pen = canvases[layer].getContext('2d')
      if (!picture || !pen) {
        live = null
        return
      }
      pen.clearRect(0, 0, scene.W, scene.H)
      pen.drawImage(picture, 0, 0)
      if (layer === 0) showYoungStars(scene, now)
    }
    slowTimes = Math.max(0, slowTimes + (performance.now() - begun > TOO_SLOW.ms ? 1 : -1))
    if (slowTimes < TOO_SLOW.times) return
    live.stop()
    live = null
  }

  const stopMoving = moving
    ? whileVisible(document.documentElement, SPARKS_FPS, (now) => {
        if (!end || !painted || left >= Math.max(...rises.map(({ from }) => from))) return
        paintAgain(painted.scene, now)
        if (left < rises[3].from) sparks.draw(painted.scene, roll, now)
      })
    : () => {}

  /** Puts every layer where the scrolling has brought it, or puts it away. */
  const show = () => {
    const ready = end && painted
    shifts = rises.map(({ from, by }) => (moving ? Math.round((Math.min(left, from) / from) * by) : left))
    canvases.forEach(({ style }, i) => {
      style.display = ready && (moving || i < 3) ? 'block' : 'none'
      if (!ready || !moving) return
      const { from } = rises[i]
      style.visibility = left < from ? 'visible' : 'hidden'
      style.transform = `translate3d(0, ${shifts[i]}px, 0)`
      // The glow also comes up slowly.
      if (i === 0) style.opacity = String(Math.min(1, 1.25 * (1 - Math.min(left, from) / from)))
    })
  }

  return {
    /** Fits the clouds to a page that can scroll `whole` screen pixels. Without an end there are none, as under the flags. */
    fit(next: PageEnd | null, whole: number) {
      end = next
      travel = whole
      clearTimeout(waiting)
      if (next && !fits(next)) waiting = window.setTimeout(paint, REST_MS)
      plan()
      show()
    },
    /** Moves the clouds. The page still has `rest` screen pixels to scroll. */
    follow(rest: number) {
      left = Math.max(0, rest)
      scrolledAt = performance.now()
      show()
    },
    /** Whether a cloud hides the sky at a place in the window. */
    hides(x: number, y: number) {
      if (!end || !painted) return false
      const { scene } = painted
      const { scale } = scene.view
      const { height } = end
      return [scene.far, scene.near].some((clouds, i) => {
        const up = height - y + shifts[i + 1]
        return scene.covers(clouds, Math.floor(x / scale), scene.H - Math.ceil(up / scale), roll)
      })
    },
    stop() {
      clearTimeout(waiting)
      clearTimeout(warming)
      stopMoving()
      live?.stop()
    },
  }
}
