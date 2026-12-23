import { bayer, mix, rgb } from './pixels'

// The two small night skies of the race between the simulators (TwoSkies.tsx). A market that is
// finished becomes a star, so all there is to draw is an empty night and one more star at a time.

export const SKY_WIDTH = 144
export const SKY_HEIGHT = 56
/** A sky holds this many stars. After that there is no dark left to put one on. */
const FULL = 4000

type StarColors = { star: string; bright: string }

export type Racer = StarColors & {
  name: string
  /** How long the program takes for one busy market, as measured for /exact-first/. */
  seconds: number
  /** Whether every star is a big one. */
  big: boolean
  /** Picks the shape of the hills and the places of the stars. */
  seed: number
}

const TOP = rgb('#07061a')
const BOTTOM = rgb('#2e2765')
const HILLS = '#05040f'

/** A number from 0 to 1 that is always the same for the same `n`. */
function scatter(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** How high the hills stand at this column. */
function hills(x: number, seed: number) {
  return 7 + Math.round(3 * Math.sin(x / 19 + seed) + 2 * Math.sin(x / 7 + seed * 2))
}

function paintNight(pen: CanvasRenderingContext2D, seed: number) {
  for (let y = 0; y < SKY_HEIGHT; y++) {
    for (let x = 0; x < SKY_WIDTH; x++) {
      const [r, g, b] = mix(TOP, BOTTOM, Math.floor((y / SKY_HEIGHT) * 5 + bayer(x, y)) / 5)
      pen.fillStyle = y >= SKY_HEIGHT - hills(x, seed) ? HILLS : `rgb(${r} ${g} ${b})`
      pen.fillRect(x, y, 1, 1)
    }
  }
}

function addStar(pen: CanvasRenderingContext2D, n: number, { star, bright, big, seed }: Racer) {
  const x = 2 + Math.floor(scatter(n * 2 + seed) * (SKY_WIDTH - 4))
  const y = 2 + Math.floor(scatter(n * 2 + 1 + seed) * (SKY_HEIGHT - 4 - hills(x, seed)))
  const shine = scatter(n + seed * 3)
  pen.fillStyle = star
  if (big || shine > 0.985) {
    pen.fillRect(x - 2, y, 5, 1)
    pen.fillRect(x, y - 2, 1, 5)
    pen.fillStyle = bright
    pen.fillRect(x - 1, y, 3, 1)
    pen.fillRect(x, y - 1, 1, 3)
    return
  }
  pen.globalAlpha = 0.35 + shine * 0.65
  pen.fillRect(x, y, 1, 1)
  pen.globalAlpha = 1
}

/**
 * Paints the empty night on the canvas and returns a function that fills it up to a number of
 * stars. Stars are only ever added, so nothing in the picture blinks.
 */
export function startSky(canvas: HTMLCanvasElement, racer: Racer) {
  const pen = canvas.getContext('2d')
  if (!pen) return () => {}
  paintNight(pen, racer.seed)
  let drawn = 0
  return (stars: number) => {
    for (; drawn < Math.min(stars, FULL); drawn++) addStar(pen, drawn, racer)
  }
}
