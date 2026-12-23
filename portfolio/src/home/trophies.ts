import type { Award } from '../content/awards'

// The cups, the medals and the chip on the trophy shelf, drawn as letters. Every letter is one
// pixel: o the outline, W the shine, Y the metal, D its shade, B the foot, R and S the ribbon,
// G, H and K the chip. A dot is empty.

const CUP = [
  '..oooooooooooo..',
  '..oWYYYYYYYYDo..',
  'oooWYYYYYYYYDooo',
  'oYoWYYYYYYYYDoDo',
  'oYoWYYYYYYYYDoDo',
  'oYoWYYYYYYYYDoDo',
  'oYYoWYYYYYYDoDDo',
  '.oYYWYYYYYYDDDo.',
  '..oooWYYYYDooo..',
  '....oWYYYYDo....',
  '.....oWYYDo.....',
  '......oYDo......',
  '......oYDo......',
  '.....oWYYDo.....',
  '...oooooooooo...',
  '...oBBBBBBBBo...',
  '..oBBBBBBBBBBo..',
  '..oooooooooooo..',
]

const MEDAL = [
  '..oooo....oooo..',
  '..oRSRo..oRSRo..',
  '..oRSSo..oSSRo..',
  '...oRSSooSSRo...',
  '...oRRSSSSRRo...',
  '....oRRSSRRo....',
  '.....oooooo.....',
  '....oWWYYYDo....',
  '...oWYYYYYYDo...',
  '..oWYYYYYYYYDo..',
  '..oWYYYYYYYYDo..',
  '..oYYYYYYYYYDo..',
  '..oYYYYYYYYDDo..',
  '...oYYYYYYDDo...',
  '....oDDDDDDo....',
  '.....oooooo.....',
]

const CHIP = [
  '...Y..Y..Y..Y...',
  '..oooooooooooo..',
  '..oGGGGGGGGGGo..',
  'YYoGHHHHHHHHGoYY',
  '..oGHKKKKKKHGo..',
  '..oGHKKKKKKHGo..',
  'YYoGHKKKKKKHGoYY',
  '..oGHKKKKKKHGo..',
  '..oGHKKKKKKHGo..',
  'YYoGHHHHHHHHGoYY',
  '..oGGGGGGGGGGo..',
  '..oooooooooooo..',
  '...Y..Y..Y..Y...',
  '....oooooooo....',
  '..oBBBBBBBBBBo..',
  '..oooooooooooo..',
]

/** Each shape, with the place of the number's top left pixel. */
const SHAPES = {
  cup: { rows: CUP, numberAt: [6, 2] },
  medal: { rows: MEDAL, numberAt: [6, 8] },
  chip: { rows: CHIP, numberAt: [6, 4] },
}

const NUMBERS = {
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
}

const COLORS: Record<string, string> = {
  o: '#05040f',
  B: '#4a3f8f',
  R: '#4aa8ff',
  S: '#edecff',
  G: '#2f8f5b',
  H: '#5fd08f',
  K: '#14122f',
}

const METALS = {
  gold: { W: '#fff6cf', Y: '#f4c84a', D: '#b97f26', number: '#7a4a10' },
  silver: { W: '#ffffff', Y: '#c3cbe6', D: '#8088b3', number: '#4a5080' },
  bronze: { W: '#ffd9b0', Y: '#d98a4e', D: '#96532a', number: '#5e2f12' },
}

const CHIP_NUMBER = '#8dffbf'

/** One path for each color in the picture, and the picture's size. */
export function drawTrophy({ shape, metal, number }: Pick<Award, 'shape' | 'metal' | 'number'>) {
  const { rows, numberAt } = SHAPES[shape]
  const palette: Record<string, string> = { ...COLORS, ...METALS[metal] }
  const paths = new Map<string, string>()
  const plot = (x: number, y: number, color: string) =>
    paths.set(color, `${paths.get(color) ?? ''}M${x} ${y}h1v1h-1z`)

  rows.forEach((row, y) => [...row].forEach((letter, x) => letter !== '.' && plot(x, y, palette[letter])))
  if (number) {
    const ink = shape === 'chip' ? CHIP_NUMBER : METALS[metal].number
    const [left, top] = numberAt
    NUMBERS[number].forEach((row, y) => [...row].forEach((dot, x) => dot === '#' && plot(left + x, top + y, ink)))
  }
  return { width: rows[0].length, height: rows.length, paths: [...paths] }
}
