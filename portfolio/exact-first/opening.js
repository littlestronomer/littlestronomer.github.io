/* Before the title: a runner in ABIDES orange gives all he has, and our messenger shows how it is done. */
import { realTime } from './clock.js'
import { abides, HIS, spark, tag } from './drawings.js'
import {
  calm, canvas, clamp, ease, F, H, once, RAD, poly, ramp, rand, stand, toCamera, W, wide, word,
} from './engine.js'
import { BLUE, GOLD, WHITE } from './palette.js'
import { abidesAt, CAUGHT, DASH, near, roadAt, START, TITLE } from './road.js'
import { eyeHeight, hud, say } from './signs.js'

const BRAKE = -29.2 // he starts to slow down

// SOUND: the music starts at full power together with the first line, without a build-up. A beat falls on CAUGHT.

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
      // SOUND: a hit for each word, when p gets to 1.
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

// Light that streaks past, behind him and in front of him, but not across him.
function streaks(from, to, count, long, colors, a) {
  for (let i = 0; i < count; i++) {
    const z = from + rand(i, 5) * (to - from)
    const l = long * (0.35 + rand(i + 3, 5))
    if (!near(z + l / 2, 700)) continue
    const front = i % 4 == 0
    const x = front ? 18 + rand(i + 7, 5) * 34 : -50 - rand(i + 7, 5) * 110
    const y = front ? (i % 8 ? rand(i + 5, 5) * 9 : 72 + rand(i + 5, 5) * 40) : 4 + rand(i + 5, 5) * 170
    const top = y + 0.8 + rand(i, 6) * (front ? 0.9 : 2.2)
    const corners = [
      [x, y, z],
      [x, y, z + l],
      [x, top, z + l],
      [x, top, z],
    ]
    poly(corners, colors[(i >> 2) % 4], { a, nofog: 1 })
  }
}

// Dust from under someone's feet, thrown up at a moment and at a place on the road.
function dust(t, i, born, x, z, size, a) {
  const age = (t - born) / (0.7 + rand(i, 7) * 0.6)
  if (age <= 0 || age >= 1) return
  const grown = ease(clamp(age * 2))
  const far = z + age * 40 * rand(i, 4)
  const color = ['#cfc8ea', '#a39bc9', '#e9e4f7'][i % 3]
  const across = (2 + grown * 7 * rand(i, 2)) * size
  stand(spark(color), x, grown * rand(i, 9) * 16 * size, far, across, {
    a: a * (1 - age) * ramp(toCamera(x, far)[1], 80, 120),
  })
}

export function opening({ t }) {
  if (t > TITLE + 1) return
  const his = abidesAt(t)

  // ABIDES. When the messenger is past him, he is soon out of the picture.
  if (t < -30.5) {
    const s = calm ? 1 : Math.floor((realTime(t) - realTime(START)) * 10) % 4
    stand(abides('run' + s), -30, calm ? 0 : (s % 2) * 2, his, HIS)
    stand(tag('ABIDES', '#ffc894'), -30, -17, his, 0.8)
    const glow = 0.7 * ramp(t, START, START + 0.8) * (1 - ramp(t, CAUGHT - 0.8, CAUGHT - 0.4))
    streaks(roadAt(START) - 700, roadAt(CAUGHT) + 700, 90, 80, ['#ffe3c4', '#ffc894', '#ff9a3d', '#d98a4a'], glow)
    for (let i = 0; i < 80; i++) {
      const born = START + 0.2 + i * 0.07
      dust(t, i, born, -30 + (rand(i, 8) - 0.5) * 8, abidesAt(born) - 6, 0.6, 0.7)
    }
  }

  // The words run along with him, and are gone when he is overtaken: letters rushing past would flash too.
  // SOUND: the first line, "You need to move faster than that, amigo", between START and CAUGHT.
  const lines = wide
    ? [firstLine('YOU NEED TO MOVE FASTER'), firstLine('THAN THAT ', 'AMIGO')]
    : [firstLine('YOU NEED TO'), firstLine('MOVE FASTER'), firstLine('THAN THAT'), firstLine('', 'AMIGO')]
  // One pixel of the letters is one pixel of the picture, or less where there is no room above the runner.
  const tall = lines[0].height
  const across = (W - 12) / Math.max(...lines.map((T) => T.width))
  const down = (head() - (wide ? 14 : 19)) / (lines.length * (tall + 2))
  const fit = Math.min(1, across, down)
  const size = (fit * tall * (150 + RAD)) / F / (wide ? 1 : 0.6)
  const on = his - roadAt(-35) - (wide ? 12 : 8) * (t + 35) // the camera turns: this keeps them in the middle
  const top = wide ? 10 : 15
  lines.forEach((tex, row) => say(t, -35, tex, '', size, { b: 9, e: 3.1, d: 150, whole: 0, row, top, on }))

  speedIsLife(t)

  const light = 0.8 * ramp(t, CAUGHT - 0.4, CAUGHT) * (1 - ramp(t, BRAKE, -28.4))
  // The street goes dark meanwhile, and half dark while ABIDES runs: lit windows rushing past would flash.
  const dark = Math.max(
    0.8 * ramp(t, START, START + 0.7) * (1 - ramp(t, CAUGHT, CAUGHT + 0.5)),
    ramp(t, CAUGHT - 0.7, CAUGHT - 0.3) * (1 - ramp(t, -28, -27.1)),
  )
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
    streaks(roadAt(CAUGHT) - 300, roadAt(CAUGHT) + 3900, 200, 260, ['#d5eeff', '#6fb7ff', '#3f86ff', '#2f69e6'], light)

  // Where his feet slide.
  for (let i = 0; i < 60; i++) {
    const born = BRAKE + 0.4 + i * 0.03
    dust(t, i, born, (rand(i, 8) - 0.5) * 34, roadAt(born) + 8, 1, 0.8)
  }
}
