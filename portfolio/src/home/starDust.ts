import { dustPictures, type DustView } from './dustPaint'
import type { Pixels } from './pixels'

// The clouds of star dust the page ends in. Most of the page has the plain night sky. Over the last stretch of scrolling
// a glow comes up from below, then the far clouds rise, and then the near ones, faster, until at the end of the page they
// stand around the northern constellations. This file decides when to paint them and where they are; dustPaint.ts paints
// them. The sky they belong to tells them how the page lies and how far it is scrolled (see skyBackground.ts).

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
 * Looks after the three canvases: the gas, the far clouds and the near ones, which CSS puts at the bottom of the window.
 * Without `moving` they are fastened to the end of the page instead.
 */
export function createDust(canvases: HTMLCanvasElement[], moving: boolean) {
  let end: PageEnd | null = null
  /** How far the whole page can scroll. */
  let travel = 0
  let painted: { view: DustView; pictures: Pixels[] } | null = null
  let rises: Rise[] = []
  /** How far each layer now is below its place at the end of the page, in screen pixels. */
  let shifts: number[] = []
  /** How far the page still has to scroll. */
  let left = 0
  let waiting = 0

  const scaleFor = ({ height }: PageEnd) => (height >= TALL ? 4 : 2)

  /** Whether the pictures there are still fit the page. */
  const fits = (next: PageEnd) => {
    if (!painted) return false
    const { view } = painted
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
    const { view, pictures } = painted
    const [, far, near] = pictures.map((picture) => heightOf(picture) * view.scale)
    const start = Math.max(1, Math.min(end.height * START.windows, travel * (1 - START.ofPage)))
    const whole = Math.max(1, travel)
    rises = [
      { from: start, by: far * GLOW_RISE },
      { from: Math.min(whole, Math.max(start, far)), by: far },
      { from: Math.min(whole, Math.max(start * NEAR_START, near)), by: near },
    ]
  }

  const paint = () => {
    if (!end) return
    const view = { ...end, scale: scaleFor(end) }
    const work = dustPictures(view)
    const pictures: Pixels[] = []
    // Each picture takes a turn of its own, so that nothing else on the page has to wait long.
    const next = () => {
      if (pictures.length < work.length) {
        pictures.push(work[pictures.length]())
        waiting = window.setTimeout(next)
        return
      }
      painted = { view, pictures }
      pictures.forEach((picture, i) => {
        picture.show(canvases[i])
        canvases[i].style.width = `${picture.width * view.scale}px`
        canvases[i].style.height = `${picture.height * view.scale}px`
      })
      plan()
      show()
    }
    next()
  }

  /** Puts every layer where the scrolling has brought it, or puts it away. */
  const show = () => {
    const ready = end && painted
    shifts = rises.map(({ from, by }) => (moving ? Math.round((Math.min(left, from) / from) * by) : left))
    canvases.forEach(({ style }, i) => {
      style.display = ready ? 'block' : 'none'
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
      show()
    },
    /** Whether a cloud hides the sky at a place in the window. */
    hides(x: number, y: number) {
      if (!end || !painted) return false
      const { view, pictures } = painted
      const { height } = end
      return pictures.some((picture, i) => {
        if (i === 0) return false
        const column = Math.floor(x / view.scale)
        const row = picture.height - Math.ceil((height - y + shifts[i]) / view.scale)
        if (column < 0 || row < 0 || column >= picture.width || row >= picture.height) return false
        return picture.image.data[(row * picture.width + column) * 4 + 3] > 0
      })
    },
    stop() {
      clearTimeout(waiting)
    },
  }
}
