/* The check: a lighthouse, and a gate that every answer has to pass. */
import { beltTop, seen, sheet } from './harbour.js'
import { block, box, ease, glow, hash, INK, lerp, ramp, says, STEEL, widthOf, words } from './kit.js'
import { OTHER, ROLL } from './story.js'
import { c, cam, DK, T, u } from './view.js'

const FAR = 300 // how far the light reaches

export function lighthouse(place) {
  if (!seen(place - FAR, FAR * 2)) return
  const x = place - cam
  const top = DK - 122
  for (let j = 0; j < 16; j++)
    box(x - 30 - j * 1.4, DK - 6 + j, 60 + j * 2.8, 1, j < 2 ? '#3f5478' : hash(j) > 0.5 ? '#1d2a47' : '#24344f')
  for (let j = 0; j < 104; j++) {
    const w = 13 + j * 0.095
    const y = top + 18 + j
    const [light, middle, dark] =
      Math.floor(j / 17) % 2 ? ['#ef7a5e', '#c8443a', '#8a2a2c'] : ['#ffffff', '#e6e2d6', '#a9aebc']
    box(x - w - 1, y, w * 2 + 2, 1, INK)
    box(x - w, y, w * 2, 1, middle)
    box(x - w, y, w * 0.5, 1, light)
    box(x + w * 0.45, y, w * 0.55, 1, dark)
  }
  for (const y of [top + 40, top + 74]) {
    box(x - 3, y, 7, 9, INK)
    box(x - 2, y + 1, 5, 7, '#ffcf6a')
  }
  box(x - 5, DK - 20, 11, 14, INK)
  box(x - 4, DK - 19, 9, 13, '#5b362c')
  // The lamp and its little roof.
  box(x - 18, top + 15, 37, 4, INK)
  box(x - 17, top + 15, 35, 2, '#6d8db8')
  box(x - 10, top, 21, 15, INK)
  box(x - 9, top + 1, 19, 13, '#ffe9a8')
  box(x - 3, top + 1, 1, 13, '#7c4a14')
  box(x + 4, top + 1, 1, 13, '#7c4a14')
  for (let j = 0; j < 8; j++) box(x - 12 + j * 1.5, top - j, 25 - j * 3, 1, '#c8443a')
  beam(x, top + 7)
}

// Two beams turn around. Seen from the side they get longer and shorter.
function beam(x, y) {
  const turn = T * 0.7
  const long = Math.round(FAR * Math.abs(Math.cos(turn)))
  const opens = 5 + 20 * Math.abs(Math.cos(turn))
  c.save()
  c.globalCompositeOperation = 'lighter'
  if (long > 6)
    for (const side of [1, -1])
      for (const [wide, strength] of [
        [1, 0.13],
        [0.6, 0.15],
        [0.3, 0.2],
      ])
        for (let i = 0; i < long; i += 2) {
          const h = 3 + (i / long) * opens * wide * 2
          const fades = Math.ceil((1 - i / long) * 9) / 9
          box(x + side * i, y - h / 2 + i * 0.06, 2, h, `rgba(255,226,150,${strength * fades})`)
        }
  c.restore()
  glow(x, y, 60, '#ffe08a', 0.75 + 0.25 * Math.abs(Math.sin(turn)))
}

const CHECK = ['CHECK', '#ffe08a']
const REWRITE = ['REWRITE', '#ff4a3a']
const PASSED = ['PASSED', '#5fe098']

/** Somebody else's answer is sent back first, and then ours goes through. */
export function checkGate(place) {
  if (!seen(place - 100, 200)) return
  const x = place - cam
  const rejected = u >= OTHER.rejected && u < OTHER.gone
  const [text, color] = rejected ? REWRITE : u < ROLL.sealed ? CHECK : PASSED
  for (const side of [-26, 22]) {
    box(x + side - 1, DK - 62, 7, 62, INK)
    box(x + side, DK - 62, 5, 62, '#2f4468')
    box(x + side, DK - 62, 1, 62, '#6d8db8')
  }
  block(x - 32, DK - 74, 65, 13, STEEL)
  box(x - 12, DK - 61, 25, 3, color)
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let j = 0; j < 42; j++) {
    c.globalAlpha = 0.2 * (1 - j / 60)
    const w = 12 + j * 0.32
    box(x - w, DK - 58 + j, w * 2, 1, color)
  }
  c.restore()
  words(text, Math.round(x - widthOf(text) / 2), DK - 70, color)
  glow(x, beltTop() - 8, 34, color, 0.5)
  // It rides in, waits under the light, and flies back in a bow.
  const back = ramp(u, OTHER.rejected + 0.02, 7.3)
  if (back < 1) {
    const into = lerp(x - 70, x - 5, ease(ramp(u, OTHER.checked - 0.22, OTHER.checked)))
    const y = beltTop() - 13 - Math.sin(back * Math.PI) * 14
    sheet(lerp(into, x - 96, ease(back)), y, u < OTHER.rejected ? 'chart' : 'bad')
  }
  if (rejected) says('WRONG MONTH!', x + 26, DK - 92, -18)
}
