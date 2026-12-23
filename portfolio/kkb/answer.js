/* The answer: the real chart from our demo, drawn across the morning sky. */
import { box, glow, line, ramp, widthOf, words } from './kit.js'
import { ANSWER, BOXES, camera, DRAWN, HINT } from './story.js'
import { c, cam, DK, u, W, WL } from './view.js'

// Traced from the chart in the demo, one number a month from January 2021 to June 2026, good to about one point.
// House prices without inflation, January 2021 = 100.
const PRICES = [
  100, 102.1, 103, 104.4, 105.9, 106.7, 108.4, 110.4, 113.3, 115.2, 119.5, 120.3, 122.1, 125.7, 131, 135.7, 148.9,
  157.7, 165, 172.5, 176.9, 178.4, 179.3, 184.5, 191, 196.6, 207.6, 209.8, 218.2, 220.3, 214.4, 210.2, 213.9, 212.1,
  206.9, 205, 197.4, 194.9, 191.3, 187.3, 188.1, 187.9, 183.6, 185.8, 182.4, 181, 182, 183.7, 183.1, 184, 183, 180.4,
  183.6, 184.7, 182.8, 183.6, 180.9, 179.3, 182.3, 181, 178.8, 176.7, 176.7, 172.6, 172.5, 174,
]
// The mortgage rate minus the inflation of the past year, from January 2022.
const RATES = [
  -30.4, -36.6, -43.2, -51.7, -55.1, -60.4, -61.3, -61.6, -63.2, -64.5, -62.8, -43.6, -36.1, -34.2, -32.9, -25.2, -20.3,
  -17, -15.7, -22.6, -21.3, -19.8, -20, -22.7, -23.4, -26, -26.1, -25, -30.8, -27.1, -16.3, -8.3, -6.3, -7, -5.9, -3.2,
  -1.1, 0.8, 1.2, 1.7, 6.7, 8.4, 9, 7.6, 5.7, 5.2, 6.7, 6.3, 5.6, 3.7, 4, 4.4, 6, 8.2,
]
const MONTHS = PRICES.length - 1
const FIRST_RATE = 12
const SHADE = '#2a1c4a'
const WHITE = '#eafcff'
const YELLOW = '#ffd23e'

// Both lines up to a share of the months, and where each of them ends.
function twoLines(x, y, w, h, share, priceColor, rateColor, thick) {
  const until = share * MONTHS
  const acrossTo = (month) => x + (month / MONTHS) * w
  const priceAt = (month) => y + h - ((PRICES[month] - 95) / 130) * h
  const rateAt = (month) => y + h - ((RATES[month - FIRST_RATE] + 69) / 82) * h
  for (let m = 1; m <= until; m++) line(acrossTo(m - 1), priceAt(m - 1), acrossTo(m), priceAt(m), priceColor, thick)
  const step = Math.max(1, Math.round(w / MONTHS))
  for (let m = FIRST_RATE + 1; m <= until; m++) {
    const steep = Math.abs(RATES[m - FIRST_RATE] - RATES[m - FIRST_RATE - 1]) > 5
    const from = acrossTo(m - 1)
    // The rate is a dashed line, but whole where it is steep, or it would fall apart.
    for (let i = 0; i < step; i++)
      if (steep || (Math.round(from) + i) % 4 < 2)
        box(from + i, rateAt(m - 1) + ((rateAt(m) - rateAt(m - 1)) * i) / step, thick, thick, rateColor)
  }
  const last = Math.floor(until)
  const lastRate = Math.max(FIRST_RATE, last)
  return [
    { x: acrossTo(lastRate), y: rateAt(lastRate) },
    { x: acrossTo(last), y: priceAt(last) },
  ]
}

const label = (text, x, y, color, size = 1) => {
  x = Math.round(Math.min(x, W - widthOf(text, size) - 4))
  y = Math.round(y)
  for (let a = -1; a < 2; a++) for (let b = -1; b < 3; b++) words(text, x + a, y + b, SHADE, size)
  words(text, x, y, color, size)
}

/** Returns where the two lines end, for the two fish that draw them, or nothing while there is no chart. */
export function answerChart() {
  const share = ramp(u, ...DRAWN)
  const strength = 1 - ramp(u, 9.3, 9.55)
  if (!share || !strength) return null
  const w = Math.min(184, W * 0.82)
  const h = Math.min(76, Math.round(WL * 0.4))
  // It is as far away as the sky: once the camera is there, the chart stays where it is.
  const stop = Math.floor(camera(8))
  const x = ANSWER - w / 2 - Math.min(cam, stop)
  const y = DK - 76 - h

  c.globalAlpha = 0.5 * strength
  for (let i = 0; i < 5; i++) for (let q = 0; q < w; q += 6) box(x + q, y + (i * h) / 4, 2, 1, '#ffe9d0')
  c.globalAlpha = strength
  for (let year = 0; year < 6; year++)
    label(String(2021 + year), x + ((year * 12) / MONTHS) * w - 4, y + h + 5, '#fff3e0')
  twoLines(x + 1, y + 2, w, h, share, SHADE, SHADE, 3)
  const ends = twoLines(x, y, w, h, share, WHITE, YELLOW, 2)
  if (share < 1) for (const [i, end] of ends.entries()) glow(end.x, end.y, 14, BOXES[i].light, 0.5)

  const under = y + 0.8 * h
  if (share > 0.55) {
    label('HOUSE PRICES', x + (29 / MONTHS) * w - 24, y - 8, WHITE)
    label('MORTGAGE RATE', x + (27 / MONTHS) * w, under, YELLOW)
  }
  if (share == 1 && u < HINT) label('+74%', ends[1].x - 25, ends[1].y + 6, WHITE, 2)
  if (u >= HINT) label('5-6 MONTHS AHEAD?', x + (27 / MONTHS) * w, under + 8, YELLOW)
  c.globalAlpha = 1
  return ends
}
