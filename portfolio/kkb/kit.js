/* Small drawing tools: whole-pixel boxes, tiny letters, soft lights and sprites. */
import { c, setPen, W } from './view.js'

export const TAU = Math.PI * 2
export const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v))
export const lerp = (a, b, part) => a + (b - a) * part
export const ramp = (v, from, to) => clamp((v - from) / (to - from))
export const ease = (part) => {
  const p = clamp(part)
  return p * p * (3 - 2 * p)
}
/** Always the same "random" number, from 0 to 1, for the same n. */
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

// Dots in a fixed pattern of 4 by 4, for shades between two colors.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
export const dots = (x, y) => BAYER[(y & 3) * 4 + (x & 3)]

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const mix = (a, b, part) => {
  const to = rgb(b)
  return (
    '#' +
    rgb(a)
      .map((v, i) =>
        Math.round(lerp(v, to[i], part))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

export const INK = '#070b16'
export const GOLD = '#ffcf4a'
// Dark, middle and light, for block().
export const STEEL = ['#16213a', '#2f4468', '#6d8db8']
export const DARK = ['#0c1428', '#1a2846', '#38517c']
export const WOOD = ['#2c1a1e', '#5b362c', '#97603f']

export const box = (x, y, w, h, color) => {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
/** A solid block with light from the upper left, and an outline. */
export const block = (x, y, w, h, [dark, middle, light]) => {
  box(x - 1, y - 1, w + 2, h + 2, INK)
  box(x, y, w, h, middle)
  box(x, y, w, 1, light)
  box(x, y, 1, h, light)
  box(x, y + h - 2, w, 2, dark)
  box(x + w - 2, y + 1, 2, h - 1, dark)
}
export const line = (x0, y0, x1, y1, color, thick = 1) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
  for (let i = 0; i <= n; i++) box(lerp(x0, x1, i / n), lerp(y0, y1, i / n), thick, thick, color)
}
export const disc = (x, y, r, color) => {
  for (let j = -r; j <= r; j++) {
    const w = Math.floor(Math.sqrt(r * r + r * 0.6 - j * j))
    if (w >= 0) box(x - w, y + j, w * 2 + 1, 1, color)
  }
}

/* Letters five pixels high. Each digit is one row, and its bits are the pixels. Most letters are three pixels wide. */
const LETTERS = Object.fromEntries(
  (
    'A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 O25552 P65644 Q25573 R65655 ' +
    'S34216 T72222 U55557 V55552 X55255 Y55222 Z71247 025552 126227 261247 361216 455711 574616 634657 771222 825252 ' +
    '975316 +02720 -00700 !22202 ?61202'
  )
    .split(' ')
    .map((glyph) => [glyph[0], { wide: 3, rows: [...glyph.slice(1)].map(Number) }]),
)
Object.assign(LETTERS, {
  '%': { wide: 5, rows: [25, 26, 4, 11, 19] },
  M: { wide: 5, rows: [17, 27, 21, 17, 17] },
  N: { wide: 4, rows: [9, 13, 11, 9, 9] },
  W: { wide: 5, rows: [17, 17, 21, 27, 17] },
  ' ': { wide: 2, rows: [] },
})
export const widthOf = (text, size = 1) => [...text].reduce((sum, ch) => sum + (LETTERS[ch].wide + 1) * size, -size)
export const words = (text, x, y, color, size = 1) => {
  for (const ch of text) {
    const { wide, rows } = LETTERS[ch]
    rows.forEach((bits, j) => {
      for (let i = 0; i < wide; i++)
        if ((bits >> (wide - 1 - i)) & 1) box(x + i * size, y + j * size, size, size, color)
    })
    x += (wide + 1) * size
  }
}
export const sign = (text, middle, y) => {
  const w = widthOf(text) + 8
  box(middle - w / 2 - 1, y - 1, w + 2, 13, '#33507a')
  box(middle - w / 2, y, w, 11, '#0d1526')
  words(text, Math.round(middle - w / 2) + 4, Math.round(y) + 3, '#ffe0a0')
}
/** A few words that somebody says. The tail points down to them. */
export const says = (text, x, y, tail = 0) => {
  const paper = '#fffdf2'
  const outline = '#070b18'
  const w = widthOf(text) + 8
  const left = Math.round(clamp(x - w / 2, 3, Math.max(3, W - w - 4)))
  y = Math.round(y)
  box(left - 1, y, w + 2, 11, outline)
  box(left, y - 1, w, 13, outline)
  box(left, y, w, 11, paper)
  words(text, left + 4, y + 3, '#241a2c')
  const at = Math.round(clamp(x + tail, left + 4, left + w - 8))
  for (let j = 0; j < 4; j++) {
    box(at - 1, y + 11 + j, 6 - j, 1, outline)
    box(at, y + 11 + j, 4 - j, 1, paper)
  }
}

export const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width, height })

// Light that fades out in steps, with dots between the steps. Each size and color is made once.
const glows = {}
const makeGlow = (r, color) => {
  const size = r * 2 + 1
  const made = canvasOf(size, size)
  const pen = made.getContext('2d')
  const image = pen.createImageData(size, size)
  const [red, green, blue] = rgb(color)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const strength = clamp(1 - Math.hypot(x - r, y - r) / r) ** 1.8 * 7
      const step = Math.floor(strength) + (strength % 1 > dots(x, y) ? 1 : 0)
      image.data.set([red, green, blue, (step / 7) * 190], (y * size + x) * 4)
    }
  pen.putImageData(image, 0, 0)
  return made
}
export const glow = (x, y, r, color, strength = 1) => {
  const light = (glows[r + color] ??= makeGlow(r, color))
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = strength
  c.drawImage(light, Math.round(x) - r, Math.round(y) - r)
  c.restore()
}

/** A picture from a function that gives each pixel its color, with a dark outline around it. */
export const sprite = (w, h, colorAt) => {
  const made = canvasOf(w, h)
  const before = c
  setPen(made.getContext('2d'))
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const color = colorAt(x, y)
      if (color) box(x, y, 1, 1, color)
      else if (sides.some(([a, b]) => colorAt(x + a, y + b))) box(x, y, 1, 1, '#070b18')
    }
  setPen(before)
  return made
}
