/* The flying anchovy of the team's own logo, sixteen pixels long. */
import { box, glow, sprite } from './kit.js'
import { c, T } from './view.js'

const BODY = ['m.....dddddd....', '.m.dddmmmmmmdd..', '..mmllllllllleod', '.s..wwwwwwwwwww.', 's.....gggggg....']
const SKIN = {
  d: '#2a6096',
  m: '#4a9ad2',
  l: '#9fdcf4',
  w: '#f4fafd',
  g: '#b9cfdf',
  s: '#9cc4dd',
  e: '#ffcf4a',
  o: '#0a1020',
}
// The pixels of the wing in the four steps of a beat, from the top left of the body.
const WING = [
  [[6, -5], [6, -4], [7, -4], [7, -3], [8, -3], [7, -2], [8, -2], [9, -2], [8, -1], [9, -1], [10, -1]],
  [[5, -3], [6, -3], [6, -2], [7, -2], [8, -2], [7, -1], [8, -1], [9, -1], [10, -1]],
  [[6, 4], [7, 4], [7, 3], [8, 3], [8, 2], [9, 2], [6, 5], [9, 1]],
  [[5, -1], [6, -1], [7, -1], [8, -1], [9, -1], [6, 0], [7, 0]],
]
const colorAt = (beat, slope) => (column, row) => {
  const x = column - 2
  const y = row - 8 - Math.round((x - 8) * slope * 0.3)
  const feather = WING[beat].findIndex(([a, b]) => a == x && b == y)
  if (feather >= 0) return feather % 3 == 2 ? '#cfe3f2' : '#ffffff'
  return SKIN[BODY[y]?.[x]]
}
const made = {}

/** One of the three. slope is -1 to 1: nose up, level, nose down. */
export const fish = (x, y, i, slope) => {
  const beat = Math.floor((T + i * 0.23) * 9) % 4
  const step = Math.abs(slope) > 0.25 ? Math.sign(slope) : 0
  const picture = (made[`${step} ${beat}`] ??= sprite(20, 21, colorAt(beat, step)))
  c.drawImage(picture, Math.round(x) - 10, Math.round(y) - 10)
}

/** The light a fish leaves behind it, in the color of its box. */
export const trail = (x, y, i, color) => {
  for (let d = 1; d < 7; d++) {
    c.globalAlpha = 0.62 - d * 0.09
    box(x - 8 - d * 4 + ((T * 22) % 4), y + Math.sin(T * 5 - d * 0.9 + i) * 1.6 + 1, d < 4 ? 2 : 1, 1, color)
  }
  c.globalAlpha = 1
  glow(x, y, 15, color, 0.42)
}
