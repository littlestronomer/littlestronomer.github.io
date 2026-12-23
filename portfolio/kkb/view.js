/* What every drawing needs to know: the pen, the size of the picture and the moment on screen. journey.js sets it
   before it draws, and everybody else only reads it. */

export let c // the pen everything is drawn with
export let W = 360 // the size of the picture, in its own large pixels
export let H = 225
export let WL = 185 // the water line
export let DK = 175 // the top of the pier
export let cam = 0 // the place in the harbour at the left edge of the picture
export let u = 0 // the moment of the story: 3 is the stop at the lakehouse, 3.5 is halfway to the next one
export let T = 0 // seconds, for what moves by itself
export let day = 0 // 0 is night, 1 is after sunrise

export const setPen = (pen) => {
  c = pen
}
export const setSize = (w, h) => {
  W = w
  H = h
  WL = H - Math.round(Math.max(38, Math.min(62, H * 0.19)))
  DK = WL - 10
}
export const setMoment = (moment, seconds, light, camera) => {
  u = moment
  T = seconds
  day = light
  cam = camera
}
