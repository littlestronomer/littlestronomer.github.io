/* Before the title: a runner in ABIDES orange plods along, and our messenger shows how it is done. */
import { realTime } from './clock.js'
import { abides, HIS, spark, tag } from './drawings.js'
import {
  calm, canvas, clamp, ease, F, H, once, RAD, poly, ramp, rand, stand, toCamera, W, wide, word,
} from './engine.js'
import { BLUE, GOLD, WHITE } from './palette.js'
import { CAUGHT, DASH, near, PLOD, roadAt, START, TITLE } from './road.js'
import { eyeHeight, hud, say } from './signs.js'

const BRAKE = -29.2 // he starts to slow down

// How far the messenger is behind the camera. He comes at full speed, and the camera needs a moment to match it.
export const behind = (t) => (t < CAUGHT ? roadAt(t) - roadAt(CAUGHT) + DASH * (CAUGHT - t) : 0)

// How much of a dash it is, for the trail of images behind him.
export const dash = (t) => (t < TITLE ? 1 - ramp(t, -28.6, -27.6) : 0)

// How far down the picture the heads are.
const head = () => H * eyeHeight(START) - 13

// A line of the first words, the last of them in gold.
const firstLine = (white, gold = '') =>
  once('first' + white + gold, () => {
    const parts = [white && word(white, WHITE, 32), gold && word(gold, GOLD, 32)].filter(Boolean)
    return canvas(parts.reduce((w, T) => w + T.width, 0), parts[0].height, (q) => {
      let x = 0
      for (const T of parts) {
        q.drawImage(T, x, 0)
        x += T.width
      }
    })
  })

// "Speed is life", a word at a time: each flies in behind him, and flies on when he brakes.
function speedIsLife(t) {
  const lines = wide ? [['SPEED', 'IS', 'LIFE']] : [['SPEED'], ['IS', 'LIFE']]
  const size = Math.min(wide ? 62 : 56, W * (wide ? 0.125 : 0.25), head() / lines.length - 7)
  const space = size * 0.32
  let i = 0
  lines.forEach((line, row) => {
    const tex = line.map((s) => word(s, s == 'LIFE' ? GOLD : WHITE))
    const widths = tex.map((T) => (T.width * size) / T.height)
    let x = -(widths.reduce((a, b) => a + b) + space * (line.length - 1)) / 2
    line.forEach((s, k) => {
      const p = ramp(t, CAUGHT + 0.04 + i * 0.3, CAUGHT + 0.34 + i * 0.3)
      const away = ramp(t, -28.75 + (2 - i) * 0.12, -28.05 + (2 - i) * 0.12)
      const dx = -W * (1 - p) ** 3 + W * 1.1 * away * away
      const top = Math.min(H * 0.055, head() - lines.length * (size + 2)) + row * (size + 2)
      const middle = x + widths[k] / 2
      if (p > 0 && away < 1) {
        // While a word moves it leaves blue images of itself behind.
        const streak = (1 - p) ** 2 * 90 + away * 60
        if (streak > 2)
          for (const n of [2, 1])
            hud(word(s, n == 1 ? BLUE : '#2447b0'), '', top, size, 0.8, middle + dx - streak * n)
        hud(tex[k], '', top, size, 1, middle + dx)
      }
      x += widths[k] + space
      i++
    })
  })
}

export function opening({ t }) {
  if (t > TITLE + 1) return
  const start = roadAt(START)

  // The slow one.
  if (t < -30.5) {
    const z = start + PLOD * (t - START)
    const s = calm ? 1 : Math.floor((realTime(t) - realTime(START)) * 3) % 4
    stand(abides('run' + s), -30, 0, z, HIS)
    stand(tag('ABIDES', '#ffc894'), -30, -17, z, 0.8)
  }

  // The words hang in the street, so they are left behind with him.
  const lines = wide
    ? [firstLine('YOU NEED TO MOVE FASTER'), firstLine('THAN THAT ', 'AMIGO')]
    : [firstLine('YOU NEED TO'), firstLine('MOVE FASTER'), firstLine('THAN THAT'), firstLine('', 'AMIGO')]
  // One pixel of the letters is one pixel of the picture, or less where there is no room above the runner.
  const tall = lines[0].height
  const across = (W - 12) / Math.max(...lines.map((T) => T.width))
  const down = (head() - (wide ? 14 : 19)) / (lines.length * (tall + 2))
  const fit = Math.min(1, across, down)
  const size = (fit * tall * (150 + RAD)) / F / (wide ? 1 : 0.6)
  lines.forEach((tex, row) => say(t, -35, tex, '', size, { b: 9, e: 6, d: 150, whole: 0, row, top: wide ? 10 : 15 }))

  speedIsLife(t)

  // Light streaks past, behind him and in front of him, but not across him.
  const light = ramp(t, CAUGHT - 0.4, CAUGHT) * (1 - ramp(t, BRAKE, -28.4))
  // The street goes dark meanwhile: lit windows rushing past would flash.
  const dark = ramp(t, CAUGHT - 0.7, CAUGHT - 0.3) * (1 - ramp(t, -28.7, -27.8))
  if (dark > 0) {
    const z = roadAt(t)
    const sheet = [
      [-105, 0, z - 900],
      [-105, 0, z + 900],
      [-105, 420, z + 900],
      [-105, 420, z - 900],
    ]
    poly(sheet, '#0d0b26', { a: 0.65 * dark, nofog: 1, key: RAD + 106 })
  }
  if (light > 0)
    for (let i = 0; i < 260; i++) {
      const z = roadAt(CAUGHT) - 300 + rand(i, 5) * 3000
      const l = 90 + rand(i + 3, 5) * 260
      if (!near(z + l / 2, 700)) continue
      const front = i % 4 == 0
      const x = front ? 18 + rand(i + 7, 5) * 34 : -50 - rand(i + 7, 5) * 110
      const y = front ? (i % 8 ? rand(i + 5, 5) * 9 : 72 + rand(i + 5, 5) * 40) : 4 + rand(i + 5, 5) * 170
      const color = ['#d5eeff', '#6fb7ff', '#3f86ff', '#2f69e6'][(i >> 2) % 4]
      const top = y + 0.8 + rand(i, 6) * (front ? 0.9 : 2.2)
      const corners = [
        [x, y, z],
        [x, y, z + l],
        [x, top, z + l],
        [x, top, z],
      ]
      poly(corners, color, { a: light, nofog: 1 })
    }

  // Dust, where his feet slide.
  for (let i = 0; i < 60; i++) {
    const born = BRAKE + 0.4 + i * 0.03
    const age = (t - born) / (0.7 + rand(i, 7) * 0.6)
    if (age <= 0 || age >= 1) continue
    const grown = ease(clamp(age * 2))
    const x = (rand(i, 8) - 0.5) * 34
    const z = roadAt(born) + 8 + age * 40 * rand(i, 4)
    stand(
      spark(['#cfc8ea', '#a39bc9', '#e9e4f7'][i % 3]),
      x,
      grown * rand(i, 9) * 16,
      z,
      2 + grown * 7 * rand(i, 2),
      { a: 0.8 * (1 - age) * ramp(toCamera(x, z)[1], 80, 120) },
    )
  }
}
