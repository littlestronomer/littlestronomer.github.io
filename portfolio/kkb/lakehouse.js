/* The lakehouse: a house on the water with a floor for each layer of the data. */
import { crate, gear, lights, seen } from './harbour.js'
import { block, box, disc, glow, GOLD, hash, INK, line, sign, STEEL, WOOD, words } from './kit.js'
import { BOXES, HOUSE } from './story.js'
import { c, cam, DK, T, u, WL } from './view.js'

const WIDE = 124
const FLOOR = 33 // how high a floor is
const ground = () => DK - 3

/** Where a box stands on the silver floor. */
export const shelfPlace = ({ shelf, place }) => [HOUSE + 49 + place * 10 - cam, ground() - FLOOR - 12 - shelf * 11]

// The files as they came, from both ships.
function bronze(x, floor) {
  for (let i = 0; i < 9; i++) {
    const high = Math.min(i < 4 ? 2 : 3, 1 + Math.floor(hash(i + 4) * 2.4))
    for (let j = 0; j < high; j++)
      crate(x + 20 + i * 11 + hash(i + j * 7) * 3, floor - 9 - j * 9, hash(i * 3 + j) > 0.5 ? 'blue' : 'copper', 8)
  }
}

// Clean series, all of the same kind. Three of them light up until a fish takes them.
function silver(x, floor) {
  for (const shelf of [0, 1]) {
    box(x + 48, floor - 1 - shelf * 11, 70, 1, '#54709a')
    for (let place = 0; place < 7; place++) {
      const wanted = BOXES.findIndex((b) => b.shelf == shelf && b.place == place)
      const [left, top] = shelfPlace({ shelf, place })
      if (wanted < 0) crate(left, top, 'silver', 7)
      else if (u < BOXES[wanted].taken) {
        crate(left, top, BOXES[wanted].kind, 7)
        glow(left + 3, top + 3, 12, BOXES[wanted].light, 0.7 + 0.3 * Math.sin(T * 5 + wanted))
      }
    }
  }
  block(x + 21, floor - 14, 17, 14, STEEL)
  gear(x + 28, floor - 7, 3, T * 2, '#7f97bd')
  lights(x + 33, floor - 11, 1, ['#58e0c0'])
  line(x + 38, floor - 5, x + 44, floor - 5 - Math.abs(Math.sin(T * 2) * 3), '#8fb0d8', 2)
}

// What is there, and in red what is missing.
function gold(x, floor) {
  box(x + 42, floor - 25, 56, 22, '#0f1626')
  box(x + 42, floor - 25, 56, 1, GOLD)
  const counted = (T * 0.12) % 1.25
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 13; i++) {
      const there = hash(i + row * 20) > 0.06 ? GOLD : '#e0483e'
      box(x + 44 + i * 4, floor - 22 + row * 5, 3, 3, (i * 4 + row) / 52 < counted ? there : '#2b3957')
    }
  for (const j of [0, 1]) crate(x + 101, floor - 9 - j * 9, 'gold', 8)
}

const FLOORS = [
  { name: 'BRONZE', fill: bronze, light: '#ff9440', strength: 0.5, wall: '#2a1610', beam: '#4b2a1c' },
  { name: 'SILVER', fill: silver, light: '#9fc8ff', strength: 0.35, wall: '#151d30', beam: '#2b3957' },
  { name: 'GOLD', fill: gold, light: '#ffd050', strength: 0.5, wall: '#2c1e0e', beam: '#5c431c' },
]

export function house() {
  if (!seen(HOUSE - 20, 160)) return
  const x = HOUSE - cam
  for (let i = 0; i < 6; i++) {
    box(x + 4 + i * 23, ground(), 6, WL - ground() + 8, '#120c16')
    box(x + 5 + i * 23, ground(), 3, WL - ground() + 8, '#55342e')
  }
  FLOORS.forEach(({ name, fill, light, strength, wall, beam }, i) => {
    const y = ground() - (i + 1) * FLOOR
    box(x - 1, y - 1, WIDE + 2, FLOOR + 1, INK)
    box(x, y, WIDE, FLOOR, WOOD[1])
    box(x + 4, y + 3, WIDE - 8, FLOOR - 6, wall)
    for (let j = 0; j < 9; j++) box(x + 6 + j * 13, y + 3, 1, FLOOR - 6, beam)
    box(x, y + FLOOR - 3, WIDE, 3, WOOD[2])
    box(x, y + FLOOR - 1, WIDE, 1, WOOD[0])
    fill(x, y + FLOOR - 3)
    glow(x + 70, y + 14, 62, light, strength)
    words(name, x + 21, y + 5, light)
    box(x + 5, y + 3, 11, FLOOR - 6, '#0a0f1e')
    line(x + 10, y, x + 10, y + FLOOR, '#54709a')
  })
  lift(x)
  roof(x, ground() - 3 * FLOOR)
}

// A box goes up through the floors and changes on the way.
function lift(x) {
  const up = (T * 0.18) % 1
  const y = ground() - 12 - up * FLOOR * 2
  box(x + 5, y + 9, 11, 2, GOLD)
  crate(x + 6, y, up < 0.4 ? 'blue' : up < 0.8 ? 'silver' : 'gold', 8)
}

function roof(x, y) {
  for (let j = 0; j < 26; j++) {
    const over = 8 - j * 2.45
    box(x - over, y - j - 1, WIDE + over * 2, 1, ['#1a2540', '#57739f', '#33507a', '#33507a'][j % 4])
  }
  box(x + 92, y - 32, 10, 20, '#120c16')
  box(x + 93, y - 32, 8, 20, '#7a3a30')
  box(x + 91, y - 34, 12, 3, '#c46a50')
  for (let i = 0; i < 6; i++) {
    const up = (T * 0.25 + i / 6) % 1
    c.globalAlpha = 0.45 * (1 - up)
    disc(x + 97 + Math.sin(up * 5 + i) * 5 + up * 14, y - 38 - up * 40, 2 + Math.round(up * 5), '#9fb0cc')
  }
  c.globalAlpha = 1
  sign('LAKEHOUSE', x + 48, y - 17)
}
