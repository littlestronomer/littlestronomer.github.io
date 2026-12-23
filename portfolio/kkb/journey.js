/* Draws any moment of the story, on two canvases of the same size: what is far away, and in front of it everything that
   passes with the camera. The camera moves by less than one of our large pixels at a time. So the front is drawn at a
   whole pixel, and render() returns the rest, for main.js to push the front that far to the left. */
import { answerChart } from './answer.js'
import { checkGate, lighthouse } from './check.js'
import { fish, trail } from './fish.js'
import {
  belt,
  crane,
  crate,
  cup,
  gull,
  lamp,
  note,
  office,
  onBelt,
  person,
  pier,
  sheet,
  ship,
  boat,
  beltTop,
} from './harbour.js'
import { box, clamp, ease, glow, hash, lerp, ramp, says } from './kit.js'
import { house, shelfPlace } from './lakehouse.js'
import { moon, mountains, mist, near, sea, sky, sun } from './sky.js'
import * as story from './story.js'
import { BOXES, COPY, NOTE, ROLL } from './story.js'
import { c, cam, DK, setMoment, setPen, setSize, T, u, W, WL } from './view.js'
import { buildTable, deflate, hall, plotter, toolWall } from './workshop.js'

const EVDS = ['#123a63', '#1f6aa8', '#7fc4ee']
const BDDK = ['#6a2c1a', '#b8552f', '#f0a070']
const ANALYST = 722
const HOME = 3476 // where the analyst stands in the morning

function harbour() {
  boat(300, false)
  boat(3806, true)
  cup(3772)
  ship(926, 'EVDS', EVDS, 'blue', 1)
  ship(1050, 'BDDK', BDDK, 'copper', 5)
  hall()
  crane(1004, 0.1, 'blue')
  crane(1130, 0.6, 'copper')
  office(764)
  office(3524)
  house()
  pier(676, 3152)
  pier(3408, 3660)
  for (const x of [690, 868, 1210, 1410, 1700, 1810, 1940, 2850, 3646]) lamp(x)
  for (const x of [840, 1868, 3628]) gull(x)

  toolWall(2085)
  belt(1190, 1462)
  belt(2300, 2760)
  belt(2860, 3040)
  onBelt(1190, 1462, 24, (x, y) => crate(x, y - 9, Math.round((x + cam) / 24) % 2 ? 'blue' : 'copper'))
  buildTable()
  deflate(2540)
  plotter(2650)
  lighthouse(3064)
  checkGate(2970)
}

// Our own table on its way from machine to machine, and the chart that comes out at the end.
function onItsWay() {
  const ride = ([from, to], x0, x1, draw) => {
    if (u <= from || u >= to) return
    const x = lerp(x0, x1, ramp(u, from, to)) - cam
    glow(x + 5, beltTop() - 7, 20, '#fff0c0', 0.6)
    draw(x)
  }
  ride(story.TO_DEFLATE, 2392, 2536, (x) => sheet(x, beltTop() - 13, 'table'))
  ride(story.TO_PLOT, 2590, 2652, (x) => sheet(x, beltTop() - 13, 'real'))
  ride([story.PLOTTED, ROLL.taken], 2690, 2702, (x) => note(x, beltTop() - 6, 'roll'))
}

function analyst() {
  person(ANALYST)
  person(HOME)
  if (u < NOTE.taken) note(ANALYST - cam + 5, DK - 28, '?')
  if (u > COPY.handed) sheet(HOME - cam + 2, DK - 33, 'ok')
}

// At the start they leap out of the sea and over the boat.
function leap(i, x, y) {
  const part = (T * 0.34 + i * 0.3) % 1
  const away = ease(u / 0.8) // to where the story needs them
  const splash = Math.max(0, 1 - Math.min(part, 1 - part) * 14)
  x = lerp(300 - cam + (part - 0.5) * 190, x, away)
  y = lerp(WL + 6 - Math.sin(part * Math.PI) * (96 - i * 12), y, away)
  if (splash) {
    c.globalAlpha = 1 - away
    for (let d = 0; d < 9; d++)
      box(x + (hash(d) - 0.5) * 20, WL - hash(d + 3) * 11 * splash, 1, 1, d % 3 ? '#cfeaf5' : '#6fb6d0')
    c.globalAlpha = 1
  }
  return [x, y, Math.cos(part * Math.PI)]
}

// What a fish carries, on a short string.
function cargo(i, x, y) {
  const { kind, taken, dropped } = BOXES[i]
  const string = () => box(x, y + 3, 1, 4, '#d8e4f0')
  if (!i && u >= NOTE.taken && u < NOTE.gone) {
    string()
    note(x, y + 7, '?')
  }
  if (u >= taken && u < dropped) {
    const part = ease((u - taken) / 0.12) // from the shelf to the string
    const [shelfX, shelfY] = shelfPlace(BOXES[i])
    if (part == 1) string()
    crate(Math.round(lerp(shelfX, x - 3, part)), Math.round(lerp(shelfY, y + 7, part)), kind, 7)
  } else if (u >= dropped && u < dropped + 0.07) {
    const part = (u - dropped) / 0.07 // down into its funnel
    crate(story.TABLE + 8 + i * 22 - cam, Math.round(lerp(y + 7, DK - 90, part * part)), kind, 7)
  }
  if (i != 1) return
  if (u >= ROLL.taken && u < ROLL.opened) {
    string()
    note(x, y + 7, u < ROLL.sealed ? 'roll' : 'sealed')
  }
  if (u >= COPY.made && u <= COPY.handed) {
    string()
    sheet(x - 5, y + 7, 'ok')
  }
}

function threeFish(tips) {
  for (let i = 2; i >= 0; i--) {
    const [place, height] = story.wayOf(i, u)
    let x = place - cam + Math.sin(T * 0.9 + i * 2) * 2
    let y = DK - height + Math.sin(T * 1.9 + i * 1.7) * 2.5
    let slope = Math.cos(T * 1.9 + i * 1.7) * -0.3
    if (u < 0.9) {
      const leaping = leap(i, x, y)
      ;[x, y] = leaping
      if (u < 0.6) slope = leaping[2]
    }
    // Two of them draw the two lines, each with the numbers it carried.
    if (tips && i < 2) {
      const busy = ease((u - 7.5) / 0.1) * (1 - ease((u - 8.12) / 0.25))
      x = lerp(x, tips[i].x + 7, busy)
      y = lerp(y, tips[i].y - 2, busy)
    }
    if (story.narrow()) x = clamp(x, 14 + i * 6, W - 14 - (2 - i) * 6)
    const light = u < BOXES[i].taken + 0.12 ? '#9fd4ee' : BOXES[i].light
    trail(x, y, i, light)
    cargo(i, x, y)
    fish(x, y, i, slope)
    if (i == 1 && u > 1.8 && u < 2.3) says('SO MANY BOXES!', x + 8, y - 24, -6)
    if (i == 1 && u > 2.96 && u < 3.4) says('FOUND ALL THREE!', x, y - 26)
  }
  if (u > 0.62 && u < 1.12) says('WHICH ONE MOVES FIRST?', ANALYST + 4 - cam, DK - 48, -2)
  if (u > 8.82 && u < 9.45) says('THANKS!', HOME - cam, DK - 50, -1)
}

/** Draws the moment, and returns how much further the camera is, from 0 to 1 of our pixels. */
export function render(far, front, w, h, moment, seconds) {
  setSize(w, h)
  const place = story.camera(moment)
  setMoment(moment, seconds, story.daylight(moment), Math.floor(place))

  setPen(far)
  c.imageSmoothingEnabled = false
  sky()
  moon()
  sun()
  mountains()
  mist()
  const tips = answerChart()

  setPen(front)
  c.imageSmoothingEnabled = false
  c.clearRect(0, 0, W, h)
  harbour()
  onItsWay()
  analyst()
  threeFish(tips)
  sea(far.canvas)
  near()
  return place - cam
}
