/* What stands along the pier and swims beside it. Everything is given its place in the harbour. */
import { block, box, DARK, disc, ease, glow, GOLD, hash, INK, lerp, line, STEEL, TAU, WOOD, words } from './kit.js'
import { c, cam, DK, T, W, WL } from './view.js'

/** Whether something at x, this wide, may be in the picture. */
export const seen = (x, width) => x + width > cam - 40 && x < cam + W + 40

/** The planks and posts from one place to another. */
export function pier(from, to) {
  if (!seen(from, to - from)) return
  const left = Math.max(from, cam - 2) - cam
  const width = Math.min(to, cam + W + 2) - cam - left
  c.globalAlpha = 0.72
  box(left, DK + 6, width, WL - DK - 6, '#070a16')
  c.globalAlpha = 1
  const first = from + Math.max(0, Math.floor((cam - 22 - from) / 22)) * 22
  for (let place = first; place < Math.min(to, cam + W + 22); place += 22) {
    const x = place - cam
    box(x + 4, DK + 4, 5, WL - DK + 5, '#150f18')
    box(x + 5, DK + 4, 2, WL - DK + 5, '#4a2f2c')
    line(x + 7, DK + 5, x + 22, WL + 1, '#241720')
  }
  box(left, DK - 1, width, 7, '#120c16')
  box(left, DK, width, 5, WOOD[1])
  box(left, DK, width, 1, '#b67a50')
  box(left, DK + 3, width, 2, WOOD[0])
  for (let place = Math.ceil((left + cam) / 9) * 9; place < left + cam + width; place += 9)
    box(place - cam, DK + 1, 1, 4, WOOD[0])
}

export function lamp(place) {
  if (!seen(place, 10)) return
  const x = place - cam
  const dark = '#0a0f1e'
  box(x - 1, DK - 44, 3, 44, dark)
  box(x, DK - 44, 1, 44, '#54709a')
  box(x - 3, DK - 2, 7, 2, dark)
  block(x - 3, DK - 51, 7, 7, ['#c0701c', '#ffd98a', '#fff6d8'])
  box(x - 5, DK - 53, 11, 2, dark)
  glow(x, DK - 48, 46, '#ffb85c', 0.75)
  glow(x, DK, 26, '#ffb85c', 0.35)
}

export function gull(place) {
  const x = place - cam
  const y = DK - 1
  box(x, y - 5, 7, 4, '#eef3f8')
  box(x + 6, y - 8, 3, 4, '#eef3f8')
  box(x + 9, y - 6, 2, 1, '#ffb347')
  box(x - 2, y - 5, 4, 2, '#8fa3bd')
  box(x + 7, y - 7, 1, 1, '#0a1020')
  box(x + 3, y - 1, 1, 2, '#ffb347')
}

/** The analyst, with one hand up. */
export function person(place) {
  const x = place - cam
  const shirt = '#c8443a'
  const skin = '#f0b98d'
  box(x - 4, DK - 21, 9, 22, INK)
  box(x - 3, DK - 20, 7, 3, '#3a2420')
  box(x - 3, DK - 17, 7, 5, skin)
  box(x + 2, DK - 16, 1, 1, '#16202e')
  box(x - 3, DK - 12, 7, 7, shirt)
  box(x - 3, DK - 5, 3, 5, '#22314f')
  box(x + 1, DK - 5, 3, 5, '#1a2742')
  box(x + 3, DK - 17, 3, 7, INK)
  box(x + 4, DK - 17, 2, 6, shirt)
  box(x + 4, DK - 19, 2, 2, skin)
}

/** Where the analyst works. */
export function office(place) {
  if (!seen(place - 10, 90)) return
  const x = place - cam
  const y = DK - 46
  block(x, y, 58, 46, ['#3a2228', '#7a4438', '#b8745a'])
  for (let j = 0; j < 6; j++) box(x, y + 7 + j * 7, 58, 1, '#5b322e')
  for (let j = 0; j < 11; j++) box(x - 6 + j * 1.2, y - j - 1, 70 - j * 2.4, 1, j % 3 ? '#33507a' : '#57739f')
  // The window: a screen, a stack of paper.
  box(x + 6, y + 8, 30, 20, INK)
  box(x + 7, y + 9, 28, 18, '#ffcf7a')
  box(x + 21, y + 9, 1, 18, '#7a4438')
  box(x + 10, y + 19, 9, 8, '#c98a4a')
  box(x + 11, y + 13, 7, 5, '#24344f')
  box(x + 24, y + 21, 9, 6, '#c98a4a')
  for (let i = 0; i < 3; i++) box(x + 25, y + 20 - i * 2, 7, 1, '#fff6e0')
  // The door, and an aerial on the roof.
  box(x + 42, y + 14, 12, 32, INK)
  box(x + 43, y + 15, 10, 31, '#2b3957')
  box(x + 50, y + 30, 1, 2, GOLD)
  glow(x + 21, y + 18, 40, '#ffb04a', 0.6)
  box(x + 10, y - 16, 2, 7, '#54709a')
  box(x + 5, y - 17, 12, 1, '#54709a')
}

const CRATES = {
  blue: ['#174a7c', '#2f86c9', '#8fd0f5'],
  copper: ['#7c351c', '#c8643c', '#f5a878'],
  silver: ['#7c8ba0', '#c3d0de', '#ffffff'],
  gold: ['#a8701c', GOLD, '#fff3bd'],
  // The three boxes of the story.
  rate: ['#a8701c', GOLD, '#fff3bd'],
  price: ['#3a86a0', '#8fe0ea', '#ffffff'],
  cpi: ['#8a2a2c', '#e0483e', '#ff9a8a'],
}
export function crate(x, y, kind, size = 9) {
  const [dark, middle, light] = CRATES[kind]
  const half = y + Math.floor(size / 2)
  block(x, y, size, size, [dark, middle, light])
  box(x + 2, half, size - 4, 1, dark)
  if (size > 8) box(x + 2, half + 2, size - 6, 1, dark)
}

/** A page: a table, the table without inflation, a chart, a wrong answer or a checked one. */
export function sheet(x, y, kind) {
  box(x - 1, y - 1, 13, 14, INK)
  box(x, y, 11, 12, '#f3efe2')
  box(x, y + 11, 11, 1, '#b8b19c')
  if (kind == 'table' || kind == 'real') {
    box(x + 1, y + 1, 9, 2, kind == 'real' ? '#3aa06a' : '#2f86c9')
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) box(x + 1 + i * 3, y + 5 + j * 2, 2, 1, '#8d95a5')
    return
  }
  line(x + 1, y + 9, x + 4, y + 3, '#1f6f8a')
  line(x + 4, y + 3, x + 9, y + 5, '#1f6f8a')
  line(x + 2, y + 8, x + 9, y + 2, '#d9912a')
  if (kind == 'ok') {
    box(x + 4, y + 5, 7, 7, '#2f9a5c')
    line(x + 5, y + 8, x + 7, y + 10, '#ffffff')
    line(x + 7, y + 10, x + 9, y + 6, '#ffffff')
  }
  if (kind == 'bad') {
    box(x - 1, y - 1, 13, 1, '#e0483e')
    line(x + 1, y + 1, x + 9, y + 10, '#e0483e', 2)
    line(x + 9, y + 1, x + 1, y + 10, '#e0483e', 2)
  }
}

/** What a fish can carry besides a box: the question, or a chart that is rolled up, or sealed after the check. */
export function note(x, y, kind) {
  x = Math.round(x)
  y = Math.round(y)
  if (kind == '?') {
    box(x - 5, y - 1, 10, 11, INK)
    box(x - 4, y, 8, 9, '#f3efe2')
    box(x - 4, y + 8, 8, 1, '#b8b19c')
    words('?', x - 2, y + 2, '#c8443a')
    return
  }
  box(x - 6, y, 13, 6, INK)
  box(x - 5, y + 1, 11, 4, '#f3efe2')
  box(x - 5, y + 4, 11, 1, '#b8b19c')
  box(x - 1, y + 1, 3, 4, kind == 'sealed' ? '#2fae66' : '#c8643c')
  if (kind == 'sealed') glow(x, y + 3, 14, '#5fe098', 0.6)
}

const BELT_SPEED = 16
export const beltTop = () => DK - 17
export function belt(from, to) {
  const left = Math.max(from, cam - 4) - cam
  const right = Math.min(to, cam + W + 4) - cam
  if (right <= left) return
  const y = beltTop()
  for (let place = Math.ceil((left + cam) / 34) * 34; place < right + cam; place += 34) {
    box(place - cam - 1, y + 5, 5, 12, '#0a0f1e')
    box(place - cam, y + 5, 2, 12, '#3b4f74')
  }
  box(left, y - 1, right - left, 8, INK)
  box(left, y, right - left, 2, '#4b5f86')
  box(left, y + 2, right - left, 4, '#1a243e')
  for (let x = left - ((((cam + left - T * BELT_SPEED) % 8) + 8) % 8); x < right; x += 8) {
    if (x < left) continue
    box(x, y, 3, 1, GOLD)
    box(x + 2, y + 3, 2, 2, '#54709a')
  }
}
/** Things that ride a belt one after another, this far apart. */
export function onBelt(from, to, gap, draw) {
  for (let place = from + ((T * BELT_SPEED) % gap); place < to; place += gap)
    if (place > cam - 20 && place < cam + W + 20) draw(place - cam, beltTop())
}

const bob = () => Math.round(Math.sin(T * 1.1) * 1.4)

/** A fishing boat of the Black Sea, with little flags when there is something to celebrate. */
export function boat(place, flags) {
  if (!seen(place - 40, 90)) return
  const x = place - cam
  const y = WL + bob()
  const paint = ['#f2d9b0', '#f2d9b0', '#c8443a', '#c8443a', '#c8443a', '#f2d9b0', '#f2d9b0']
  for (let j = 0; j < 13; j++) {
    const left = x - 36 + j * 1.1 - Math.max(0, 5 - j) * 1.6
    const right = x + 34 - j * 0.9 + Math.max(0, 6 - j) * 1.9
    box(left, y - 11 + j, right - left, 1, paint[j] ?? (j < 11 ? '#1f5f86' : '#123a56'))
    box(left, y - 11 + j, 2, 1, '#0a1020')
  }
  block(x - 25, y - 27, 21, 16, ['#8a6a4a', '#e8d9b8', '#fff8e2'])
  box(x - 22, y - 24, 6, 6, '#ffcf6a')
  box(x - 13, y - 24, 6, 6, '#ffcf6a')
  box(x - 28, y - 30, 27, 3, '#c8443a')
  glow(x - 14, y - 21, 26, '#ffb04a', 0.6)
  box(x + 9, y - 49, 2, 38, '#6a4632')
  line(x + 10, y - 46, x + 32, y - 15, '#7f97b8')
  line(x + 10, y - 46, x - 26, y - 30, '#7f97b8')
  box(x + 8, y - 53, 4, 4, '#fff0bc')
  glow(x + 10, y - 51, 34, '#ffc060', 0.8)
  if (!flags) return
  for (let i = 0; i < 9; i++) {
    const at = (i + 0.5) / 9
    box(lerp(x + 10, x + 32, at), lerp(y - 46, y - 15, at) + 1, 3, 3, [GOLD, '#e0483e', '#58b7b5'][i % 3])
  }
}

/** The cup, on board of the boat. */
export function cup(place) {
  if (!seen(place - 20, 40)) return
  const x = place - cam
  const y = WL - 10 + bob()
  glow(x, y - 12, 40, '#ffd860', 0.9)
  box(x - 9, y - 4, 19, 5, INK)
  box(x - 8, y - 3, 17, 4, WOOD[1])
  words('1', x - 1, y - 3, GOLD)
  box(x - 4, y - 8, 9, 5, INK)
  box(x - 3, y - 7, 7, 3, '#d9912a')
  for (let j = 0; j < 16; j++) {
    const w = 10 - Math.max(0, j - 8) * 0.9
    box(x - w - 1, y - 24 + j, w * 2 + 3, 1, INK)
    box(x - w, y - 24 + j, w * 2 + 1, 1, GOLD)
    box(x - w + 2, y - 24 + j, 3, 1, '#fff3bd')
    box(x + w - 3, y - 24 + j, 3, 1, '#c98a1c')
  }
  for (const side of [-1, 1]) {
    box(x + side * 13 - 1, y - 22, 3, 9, GOLD)
    box(x + side * 11 - 1, y - 22, 3, 2, GOLD)
    box(x + side * 11 - 1, y - 14, 3, 2, GOLD)
  }
}

/** A ship that brings the numbers, with its name on the side. */
export function ship(place, name, [dark, middle, light], cargo, seed) {
  if (!seen(place - 10, 130)) return
  const x = place - cam
  const y = WL - 4 + Math.round(Math.sin(T * 0.7 + seed))
  for (let j = 0; j < 26; j++) {
    const left = x + j * 0.55
    const right = x + 108 - j * 0.35 + Math.max(0, 8 - j) * 1.3
    box(left, y - 22 + j, right - left, 1, j < 2 ? light : j < 17 ? middle : j < 19 ? '#f0e6d0' : '#7a2620')
    box(left, y - 22 + j, 2, 1, INK)
    box(right - 2, y - 22 + j, 2, 1, dark)
  }
  words(name, x + 22, y - 17, '#fff6e0', 2)
  block(x + 6, y - 60, 24, 38, ['#6b7c98', '#d6dfe9', '#ffffff'])
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      box(x + 10 + i * 6, y - 55 + j * 9, 4, 4, hash(i + j * 3 + seed) > 0.25 ? '#ffcf6a' : '#33466a')
  block(x + 12, y - 72, 9, 11, [dark, middle, light])
  glow(x + 18, y - 44, 34, '#ffb04a', 0.45)
  for (let i = 0; i < 5; i++) {
    const high = 2 + Math.floor(hash(i + seed) * 3)
    for (let j = 0; j < high; j++) crate(x + 36 + i * 13, y - 34 - j * 13, cargo, 12)
  }
}

/** Lifts one box after another out of a ship. */
export function crane(place, seed, cargo) {
  if (!seen(place - 50, 90)) return
  const x = place - cam
  const top = DK - 104
  const brown = '#7c4a14'
  for (const side of [-12, 10]) {
    box(x + side - 1, top, 6, 104, INK)
    box(x + side, top, 4, 104, '#d98a2a')
    box(x + side, top, 1, 104, '#ffc870')
    for (let j = 0; j < 7; j++) box(x + side, top + 8 + j * 14, 4, 2, brown)
  }
  for (let j = 0; j < 7; j++) line(x - 8, top + 8 + j * 14, x + 10, top + 20 + j * 14, '#8f5a1c')
  box(x - 49, top - 1, 84, 8, INK)
  box(x - 48, top, 82, 6, '#d98a2a')
  box(x - 48, top, 82, 1, '#ffd98a')
  for (let i = 0; i < 10; i++) line(x - 46 + i * 8, top + 1, x - 42 + i * 8, top + 5, brown)
  // There with a box, and back without one.
  const turn = (T * 0.16 + seed) % 1
  const full = turn < 0.5
  const hook = lerp(x - 38, x + 24, ease(full ? turn * 2 : 2 - turn * 2))
  const rope = 26 + 52 * Math.abs(Math.cos(turn * TAU)) ** 3
  block(hook - 5, top + 6, 11, 5, DARK)
  box(hook, top + 11, 1, rope, '#a9bcd8')
  if (full) crate(hook - 6, top + 11 + rope, cargo, 12)
  else box(hook - 2, top + 11 + rope, 5, 3, '#a9bcd8')
  block(x - 10, top + 12, 20, 14, STEEL)
  box(x - 7, top + 15, 9, 6, '#ffe0a0')
  glow(x - 3, top + 18, 18, '#ffc060', 0.5)
  box(x - 48, top - 4, 3, 3, Math.sin(T * 3) > 0 ? '#ff5a4a' : '#5a1f24')
}

export function gear(x, y, r, turn, color) {
  for (let i = 0; i < 8; i++) {
    const a = turn + (i * TAU) / 8
    box(x + Math.cos(a) * (r + 1) - 1, y + Math.sin(a) * (r + 1) - 1, 3, 3, color)
  }
  disc(x, y, r, color)
  disc(x, y, Math.max(1, r - 3), '#111b30')
  box(x, y, 1, 1, color)
}
/** Small lights that go on and off by themselves. */
export function lights(x, y, n, colors) {
  for (let i = 0; i < n; i++)
    box(x + i * 4, y, 2, 2, Math.sin(T * 5 + i * 1.9) > 0 ? colors[i % colors.length] : '#17233c')
}
