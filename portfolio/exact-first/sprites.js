/* The people, cut out of the character sheets (scripts/make_exact_first_assets.py). Each is a few rows of letters, one
   letter for each color. */
import { drawings, palette } from './sprites.json'

const cache = {}

// A drawing as a canvas, by default with a light line around it so that dark clothes show on dark ground.
export const spr = (name, outline = true) => {
  if (cache[name]) return cache[name]
  const rows = drawings[name]
  const w = rows[0].length
  const h = rows.length
  const c = document.createElement('canvas')
  c.width = w + 2
  c.height = h + 2
  const q = c.getContext('2d')
  const at = (x, y) => rows[y] && rows[y][x] && rows[y][x] != '.'
  for (let y = -1; y <= h; y++)
    for (let x = -1; x <= w; x++) {
      if (at(x, y)) q.fillStyle = palette[rows[y][x]]
      else if (outline && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) q.fillStyle = '#f6f3ea'
      else continue
      q.fillRect(x + 1, y + 1, 1, 1)
    }
  return (cache[name] = c)
}
