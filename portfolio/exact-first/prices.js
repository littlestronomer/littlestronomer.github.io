/* The price curves. Both programs draw the same one until two messages are swapped; from there the wrong one drifts
   away. The question at the start has its own pair: without the two new traders, and with them. */
import { passAt } from './road.js'

export const SWAP = passAt(42.1)

export const calmPrice = (z) => 80 + 13 * Math.sin(z / 71) + 8 * Math.sin(z / 33 + 1) + 4 * Math.sin(z / 13)

export const wildPrice = (z, z0) =>
  calmPrice(z) + Math.min(1, (z - z0) / 60) * (17 * Math.sin(z / 15.3) + 10 * Math.sin(z / 8.9 + 1) * Math.sin(z / 43))
export const price = (z) => 66 + 15 * Math.sin(z / 83) + 9 * Math.sin(z / 37 + 1) + 5 * Math.sin(z / 16)

export const wrongPrice = (z) =>
  z < SWAP
    ? price(z)
    : price(z) +
      Math.min(70, (z - SWAP) * 0.55) * Math.sin((z - SWAP) / 60 + 0.4) +
      12 * Math.sin((z - SWAP) / 19)
