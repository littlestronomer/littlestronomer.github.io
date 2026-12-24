import { noise, type DustScene } from './dustPaint'
import { rgb } from './pixels'

// Specks of glowing dust that come off the near clouds, float up and go out.

/** How many there are on a picture 720 pixels wide. */
const MANY = 78
/** How long one lives, and how high it rises in that time, as a share of the window. */
const LIFE_MS = { least: 7000, more: 8000 }
const RISE = { least: 0.12, more: 0.24 }
/** From nearly out to brightest. */
const INKS = ['#8f503d', '#cb8a4d', '#f4ca88', '#fff1cf'].map((hex) => `rgb(${rgb(hex).join(' ')})`)

type Spark = {
  x: number
  y: number
  born: number
  life: number
  rise: number
  /** How far it is blown to the side while it lives. */
  lean: number
  /** Makes each wander and flicker in its own way. */
  seed: number
  /** From 0 to 1. The brightest are little crosses. */
  bright: number
}

/** The first place with dust in a column, from above. */
function topOf(scene: DustScene, x: number, roll: number) {
  const { near, H } = scene
  let y = Math.max(0, Math.floor(near.top[x] - near.swell[x] * 2))
  while (y < H && !scene.covers(near, x, y, roll)) y++
  return y
}

export function createSparks(canvas: HTMLCanvasElement) {
  let sparks: Spark[] = []

  /** Lets one go at a random place, more often from the high clouds beside the page than from the low ones. */
  const light = (scene: DustScene, roll: number, born: number, life: number): Spark | null => {
    const x = Math.floor(Math.random() * scene.W)
    const y = topOf(scene, x, roll)
    if (y >= scene.H || Math.random() > 0.25 + 1.6 * (1 - y / scene.H)) return null
    return {
      x,
      y: y + Math.random() * 12,
      born,
      life,
      rise: scene.H * (RISE.least + Math.random() * RISE.more),
      lean: (Math.random() - 0.35) * 26,
      seed: Math.random() * 90,
      bright: Math.random(),
    }
  }

  return {
    /** Draws them over a scene that has rolled so far. */
    draw(scene: DustScene, roll: number, now: number) {
      const pen = canvas.getContext('2d')
      if (!pen) return
      sparks = sparks.filter(({ born, life }) => now - born < life)
      // The first ones are of every age already, later ones come one by one.
      const first = sparks.length === 0
      const many = Math.round((MANY * scene.W) / 720)
      for (let tries = first ? many * 3 : 2; tries > 0 && sparks.length < many; tries--) {
        const life = LIFE_MS.least + Math.random() * LIFE_MS.more
        const spark = light(scene, roll, first ? now - Math.random() * life : now, life)
        if (spark) sparks.push(spark)
      }
      pen.clearRect(0, 0, canvas.width, canvas.height)
      for (const { x, y, born, life, rise, lean, seed, bright } of sparks) {
        const age = (now - born) / life
        const column = Math.round(x + lean * age + (noise(age * 5 + seed, seed) - 0.5) * 14)
        const row = Math.round(y - rise * age)
        const flicker = 0.75 + 0.25 * Math.sin(now / 260 + seed * 9)
        const glow = Math.min(1, age * 6) * (1 - age) ** 0.8 * flicker
        const alpha = Math.min(1, 0.3 + Math.round(glow * 5) / 5)
        pen.fillStyle = INKS[Math.min(INKS.length - 1, Math.floor(glow * (2.4 + bright * 2)))]
        pen.globalAlpha = alpha
        pen.fillRect(column, row, 1, 1)
        if (bright < 0.72 || glow < 0.3) continue
        pen.globalAlpha = alpha / 2
        pen.fillRect(column - 1, row, 3, 1)
        pen.fillRect(column, row - 1, 1, 3)
      }
      pen.globalAlpha = 1
    },
    /** Puts them all out and fits the canvas to a scene. */
    fit({ W, H }: DustScene) {
      sparks = []
      canvas.width = W
      canvas.height = H
    },
  }
}
