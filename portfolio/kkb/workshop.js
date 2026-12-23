/* The workshop: the wall with the tools, and the three machines that do the math. */
import { lights, seen } from './harbour.js'
import { block, box, clamp, DARK, disc, ease, glow, GOLD, INK, lerp, line, ramp, sign, STEEL, words } from './kit.js'
import { skyPicture } from './sky.js'
import { BOXES, DEFLATED, PLOTTED, TABLE } from './story.js'
import { c, cam, DK, T, u, W } from './view.js'

const HALL = [2010, 2790]
const HIGH = 118
const PANEL = 60 // the walls repeat every so many pixels

/** Walls with tall windows, a roof and a row of lamps. */
export function hall() {
  const [from, to] = HALL
  if (!seen(from, to - from)) return
  const top = DK - HIGH
  const first = from + Math.max(0, Math.floor((cam - PANEL - from) / PANEL)) * PANEL
  for (let place = first; place < Math.min(to, cam + W + PANEL); place += PANEL) panel(place - cam, top)
  const left = from - cam
  const wide = to - from
  for (let j = 0; j < 9; j++) box(left - 8 + j, top - j - 1, wide + 16 - j * 2, 1, j % 3 ? '#22345a' : '#4c6a9a')
  box(left - 9, top, wide + 18, 2, INK)
}

function panel(x, top) {
  box(x, top, PANEL, HIGH, '#101a38')
  box(x, top, PANEL, 3, '#263a62')
  box(x, top + 86, PANEL, 32, '#33202a')
  box(x, top + 86, PANEL, 2, '#7a4a3a')
  for (let i = 0; i < 6; i++) box(x + i * 10, top + 88, 1, 30, '#24161f')
  // The sky and the hills outside.
  c.save()
  c.beginPath()
  c.rect(x + 11, top + 16, 38, 62)
  c.clip()
  c.drawImage(skyPicture, 0, 0)
  c.globalAlpha = 0.5
  box(x + 11, top + 16, 38, 62, '#12305a')
  c.globalAlpha = 0.9
  disc(x + 24, top + 90, 24, '#0c1a38')
  disc(x + 46, top + 92, 20, '#0a1630')
  c.restore()
  for (let i = 0; i < 4; i++) box(x + 10 + i * 13, top + 15, 1, 64, '#33507a')
  for (let j = 0; j < 5; j++) box(x + 10, top + 15 + j * 16, 40, 1, '#33507a')
  box(x + 9, top + 79, 42, 2, '#4c6a9a')
  // A post with rivets, and a lamp under the roof.
  box(x - 3, top, 6, HIGH, '#1a2746')
  box(x - 3, top, 1, HIGH, '#46628f')
  for (let j = 0; j < 10; j++) box(x - 1, top + 6 + j * 12, 2, 1, '#6d8db8')
  line(x, top + 12, x + 30, top + 2, '#2f4468')
  line(x + 30, top + 2, x + 60, top + 12, '#2f4468')
  box(x + 30, top, 1, 12, '#0a0f1e')
  box(x + 26, top + 11, 9, 3, '#38517c')
  box(x + 27, top + 14, 7, 1, '#fff0bc')
  glow(x + 30, top + 16, 54, '#ffb45c', 0.7)
  glow(x + 30, top + 100, 40, '#ff9a40', 0.22)
}

// Seven simple tools, as boxes: x, y, width, height.
const TOOLS = [
  [[0, 4, 3, 3], [2, 2, 2, 2], [4, 0, 2, 3]],
  [[0, 0, 6, 2], [2, 2, 2, 5]],
  [[0, 5, 1, 2], [2, 3, 1, 4], [4, 1, 1, 6]],
  [[1, 0, 4, 1], [0, 1, 1, 4], [5, 1, 1, 4], [1, 5, 4, 1], [5, 6, 2, 1]],
  [[0, 0, 6, 1], [0, 3, 6, 1], [0, 6, 6, 1], [0, 0, 1, 7], [5, 0, 1, 7]],
  [[2, 0, 2, 7], [0, 2, 6, 2]],
  [[0, 6, 6, 1], [1, 3, 4, 3], [2, 0, 2, 3]],
]
const PICKS = [4, 4, 4, 11, 23, 30, 37, 42] // the order in which the arm takes them
const PER_ROW = 9

/** The 45 tools on their wall, and the model in front of it: one arm, two lamps for eyes. */
export function toolWall(place) {
  if (!seen(place - 80, 200)) return
  const x = place - cam
  const y = DK - 108
  const pick = PICKS[Math.floor(T / 1.3) % PICKS.length]
  box(x - 2, y - 2, 126, 76, INK)
  box(x, y, 122, 72, '#3c2a2a')
  box(x, y, 122, 1, '#97603f')
  for (let n = 0; n < 45; n++) {
    const left = x + 6 + (n % PER_ROW) * 13
    const top = y + 5 + Math.floor(n / PER_ROW) * 13
    const on = n == pick
    if (on) box(left - 2, top - 2, 11, 12, GOLD)
    box(left - 1, top - 1, 9, 10, on ? '#6a4310' : '#2c1f22')
    const color = on ? '#fff3bd' : ['#8fb0d8', '#c3d0de', '#e0a060'][n % 3]
    for (const [a, b, w, h] of TOOLS[n % TOOLS.length]) box(left + 1 + a, top + b, w, h, color)
    if (on) glow(left + 3, top + 4, 16, '#ffc040', 0.8)
  }
  arm(x, y, pick)
  sign('45 TOOLS', x + 61, y - 15)
}

function arm(x, y, pick) {
  const footX = x + 62
  const footY = DK - 20
  // Out to the tool, and back.
  const part = (T / 1.3) % 1
  const out = part < 0.75 ? ease(part * 3) : ease((1 - part) * 4)
  const handX = lerp(footX + 34, x + 9 + (pick % PER_ROW) * 13, out)
  const handY = lerp(footY - 14, y + 9 + Math.floor(pick / PER_ROW) * 13, out)
  const elbowX = (footX + handX) / 2 + (handX > footX ? 16 : -16)
  const elbowY = Math.min(footY, handY) + 12
  const bones = [[footX, footY - 4, elbowX, elbowY], [elbowX, elbowY, handX, handY + 6]]
  for (const [x0, y0, x1, y1] of bones) {
    line(x0 - 2, y0, x1 - 2, y1, INK, 6)
    line(x0 - 1, y0, x1 - 1, y1, '#d98a2a', 4)
    line(x0 - 1, y0, x1 - 1, y1, '#ffc870')
  }
  disc(elbowX, elbowY, 4, INK)
  disc(elbowX, elbowY, 3, '#6d8db8')
  box(handX - 4, handY + 3, 9, 4, '#38517c')
  box(handX - 5, handY, 2, 5, '#a9bcd8')
  box(handX + 4, handY, 2, 5, '#a9bcd8')
  block(footX - 16, footY - 2, 32, 22, STEEL)
  box(footX - 10, footY + 3, 20, 9, '#0a1020')
  const eye = T % 4 < 0.15 ? 1 : 3
  for (const side of [-5, 3]) box(footX + side, footY + 6, 3, eye, '#58e0c0')
  glow(footX, footY + 7, 18, '#38c0b0', 0.6)
}

const machine = (x, y, w, h, name) => {
  block(x, y, w, h, STEEL)
  box(x + 2, y + 2, w - 5, 2, '#46628f')
  for (const a of [3, w - 6]) for (const b of [5, h - 6]) box(x + a, y + b, 2, 2, '#9fb6d6')
  sign(name, x + Math.round(w / 2), y + 6)
}

/** Three funnels, one for each box, and one table. */
export function buildTable() {
  if (!seen(TABLE - 20, 110)) return
  const x = TABLE - cam
  const y = DK - 78
  const busy = u > BOXES[0].dropped + 0.02 && u < 5.5
  const press = busy ? Math.abs(Math.sin(T * 5)) ** 3 : 0.1
  BOXES.forEach(({ light }, i) => {
    for (let j = 0; j < 12; j++) box(x + 1 + i * 22 + j * 0.6, y - 13 + j, 20 - j * 1.2, 1, j < 2 ? light : '#33507a')
  })
  machine(x, y, 66, 78, 'BUILD TABLE')
  box(x + 11, y + 21, 44, 32, INK)
  box(x + 12, y + 22, 42, 30, '#101a30')
  glow(x + 33, y + 42, 24, '#ff9a40', 0.4 + 0.5 * press)
  // Two columns of the table for each box that has fallen in.
  BOXES.forEach(({ dropped }, i) => {
    if (u <= dropped + 0.06) return
    for (let row = 0; row < 4; row++)
      for (const column of [0, 1])
        box(x + 15 + (i * 2 + column) * 6, y + 37 + row * 3, 5, 2, [GOLD, '#8fe0ea', '#e0483e'][i])
  })
  box(x + 15, y + 22, 36, 3 + press * 9, '#6d8db8')
  box(x + 15, y + 25 + press * 9, 36, 3, '#c3d0de')
  lights(x + 24, y + 56, 5, ['#7fe0a8', GOLD, '#ff7a4a'])
}

/** The balloon is full of inflation until you get there, and gets smaller as you scroll on. */
export function deflate(place) {
  if (!seen(place - 30, 130)) return
  const x = place - cam
  const y = DK - 46
  const out = ramp(u, ...DEFLATED)
  const hissing = out > 0 && out < 1
  const full = lerp(11, 27, ease((u - 5.35) / 0.3))
  const r = Math.round(lerp(full, 9, ease(out)) + (hissing ? Math.sin(T * 7) * 0.7 : 0))
  const middle = y - 8 - r
  if (hissing)
    for (let i = 0; i < 9; i++) {
      const gone = (T * 1.5 + i / 9) % 1
      c.globalAlpha = 0.7 * (1 - gone)
      const puff = [x + 60 + gone * 40, y + 4 - gone * 16 + Math.sin(i * 3) * 4, 1 + Math.round(gone * 4)]
      disc(...puff, i % 3 ? '#ffc8b8' : '#f0705a')
    }
  c.globalAlpha = 1
  disc(x + 28, middle, r + 1, INK)
  disc(x + 28, middle, r, '#d8493c')
  disc(x + 28 - Math.round(r * 0.25), middle - Math.round(r * 0.25), Math.round(r * 0.6), '#f0705a')
  box(x + 28 - r * 0.5, middle - r * 0.6, 4, 3, '#ffc8b8')
  if (r > 12) words('%', x + 24, middle - 4, '#fff6e0', 2)
  box(x + 25, y - 8, 7, 9, INK)
  box(x + 26, y - 8, 5, 9, '#97603f')
  machine(x, y, 56, 46, 'DEFLATE')
  box(x + 8, y + 22, 40, 5, INK)
  box(x + 9, y + 23, 38 * clamp((r - 8) / 19), 3, r > 14 ? '#e0483e' : '#5fe098')
  block(x + 56, y + 2, 7, 5, DARK)
}

/** Draws the chart, but it comes out rolled up: you see it at the end. */
export function plotter(place) {
  if (!seen(place - 20, 90)) return
  const x = place - cam
  const y = DK - 52
  const busy = u > PLOTTED - 0.1 && u < PLOTTED + 0.14
  machine(x, y, 44, 52, 'PLOT')
  box(x + 7, y + 22, 30, 11, INK)
  for (let i = 0; i < 7; i++) {
    const up = busy ? Math.round(3 + Math.sin(T * 14 + i * 2) * 3) : 3
    box(x + 9 + i * 4, y + 24 + up, 3, 2, i % 2 ? GOLD : '#8fe0ea')
  }
  if (busy) glow(x + 22, y + 28, 22, GOLD, 0.6)
}
