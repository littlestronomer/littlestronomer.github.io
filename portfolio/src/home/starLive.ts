import { linkProgram, readByCell } from './graphicsCard'
import type { Rgb } from './pixels'
import { TWINKLE_AT } from './starChart'
import { BRIGHTER, CELL, DIMMER, REACH, starSheet, type FieldStar } from './starField'

// Draws the loose stars on the graphics card. It is told once where every star is, and after that only how far the page
// has scrolled and what time it is, and it draws thousands of them in one go. Stamping them one by one, as drawField in
// starField.ts does, takes most of the time there is between two pictures on a large screen, and the page stutters as
// it scrolls. That way is still there for browsers without a graphics card, and both draw the same.

const STAR_VERTEX = `#version 300 es
/** Across the sky, down the strip of sky it travels, and how far it moves for each pixel the page scrolls. */
layout(location = 0) in vec3 aPlace;
/** Its picture, and where its twinkling starts and how fast it runs. */
layout(location = 1) in vec3 aLook;
uniform vec2 uSize;
uniform float uScale;
uniform float uScrolled;
uniform float uSeconds;
uniform int uBrighter[${BRIGHTER.length}];
uniform int uDimmer[${DIMMER.length}];
out vec2 vCell;
flat out int vPicture;

void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  float wave = sin(uSeconds * aLook.z + aLook.y);
  vPicture = int(aLook.x);
  if (aLook.z > 0.0 && wave > float(${TWINKLE_AT.brighter})) vPicture = uBrighter[vPicture];
  else if (aLook.z > 0.0 && wave < float(${TWINKLE_AT.dimmer})) vPicture = uDimmer[vPicture];
  vCell = corner * ${CELL}.0;
  float top = floor(aPlace.y * uScale - uScrolled * aPlace.z + 0.5);
  vec2 place = vec2(aPlace.x * uScale, top) + (vCell - ${REACH}.0) * uScale;
  gl_Position = vec4(place / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`

const STAR_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uSheet;
in vec2 vCell;
flat in int vPicture;
out vec4 result;

void main() {
  vec4 color = texelFetch(uSheet, ivec2(vPicture * ${CELL} + int(vCell.x), int(vCell.y)), 0);
  result = vec4(color.rgb * color.a, color.a);
}`

const DOT_VERTEX = `#version 300 es
layout(location = 0) in vec2 aPlace;
layout(location = 1) in vec4 aColor;
uniform vec2 uSize;
uniform float uScale;
flat out vec4 vColor;

void main() {
  vec2 place = aPlace + vec2(gl_VertexID & 1, gl_VertexID >> 1) * uScale;
  vColor = vec4(aColor.rgb * aColor.a, aColor.a);
  gl_Position = vec4(place / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`

const DOT_FRAGMENT = `#version 300 es
precision highp float;
flat in vec4 vColor;
out vec4 result;

void main() {
  result = vColor;
}`

/** So many numbers describe a star, and so many a dot: its place, its color and its alpha. */
const PER_STAR = 6
const PER_DOT = 6

/** Gets the graphics card ready to draw on a canvas, or returns null where there is none, or only a slow stand-in for one. */
export function createLiveStars(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, failIfMajorPerformanceCaveat: true })
  if (!gl) return null
  let stars: FieldStar[] = []
  let dots = new Float32Array(1024 * PER_DOT)
  let dotCount = 0

  /** Describes one star or dot with two groups of three, or two and four, numbers from a list that is all of them. */
  const layout = (buffer: WebGLBuffer, first: number, second: number) => {
    const array = gl.createVertexArray()
    const bytes = Float32Array.BYTES_PER_ELEMENT
    gl.bindVertexArray(array)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (const [place, size, from] of [
      [0, first, 0],
      [1, second, first],
    ]) {
      gl.enableVertexAttribArray(place)
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, (first + second) * bytes, from * bytes)
      gl.vertexAttribDivisor(place, 1)
    }
    return array
  }

  const setUp = () => {
    const star = linkProgram(gl, STAR_VERTEX, STAR_FRAGMENT)
    const dot = linkProgram(gl, DOT_VERTEX, DOT_FRAGMENT)
    const starBuffer = gl.createBuffer()
    const dotBuffer = gl.createBuffer()
    const starLayout = layout(starBuffer, 3, 3)
    const dotLayout = layout(dotBuffer, 2, 4)
    const sheet = starSheet()
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet.image)
    readByCell(gl)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(star)
    gl.uniform1iv(gl.getUniformLocation(star, 'uBrighter'), BRIGHTER)
    gl.uniform1iv(gl.getUniformLocation(star, 'uDimmer'), DIMMER)
    const places = (program: WebGLProgram) => ({
      size: gl.getUniformLocation(program, 'uSize'),
      scale: gl.getUniformLocation(program, 'uScale'),
      scrolled: gl.getUniformLocation(program, 'uScrolled'),
      seconds: gl.getUniformLocation(program, 'uSeconds'),
    })
    return {
      star,
      dot,
      starBuffer,
      dotBuffer,
      starLayout,
      dotLayout,
      texture,
      inStar: places(star),
      inDot: places(dot),
    }
  }
  let parts = setUp()

  const handOver = () => {
    const data = new Float32Array(stars.length * PER_STAR)
    stars.forEach(({ x, y, drift, picture, phase, speed }, i) => {
      data.set([x, y, drift, picture, phase, speed], i * PER_STAR)
    })
    gl.bindBuffer(gl.ARRAY_BUFFER, parts.starBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  }

  // The system can take the graphics card away for a moment, for example when the computer sleeps.
  const onLost = (event: Event) => event.preventDefault()
  const onRestored = () => {
    parts = setUp()
    handOver()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  return {
    /** Tells the graphics card which stars there are. */
    load(next: FieldStar[]) {
      stars = next
      handOver()
    },
    /** Adds one sky pixel at a place in the window, to be drawn over the stars the next time. */
    dot(x: number, y: number, color: Rgb, alpha: number) {
      if ((dotCount + 1) * PER_DOT > dots.length) {
        const more = new Float32Array(dots.length * 2)
        more.set(dots)
        dots = more
      }
      const at = dotCount * PER_DOT
      dots[at] = x
      dots[at + 1] = y
      dots[at + 2] = color[0] / 255
      dots[at + 3] = color[1] / 255
      dots[at + 4] = color[2] / 255
      dots[at + 5] = Math.min(1, alpha)
      dotCount++
    },
    /** Draws all of it, as drawField does. */
    draw(scale: number, scrolled: number, now: number) {
      const { width, height } = canvas
      const { inStar, inDot } = parts
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(parts.star)
      gl.bindVertexArray(parts.starLayout)
      gl.uniform2f(inStar.size, width, height)
      gl.uniform1f(inStar.scale, scale)
      gl.uniform1f(inStar.scrolled, scrolled)
      gl.uniform1f(inStar.seconds, now / 1000)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, stars.length)
      if (dotCount) {
        gl.useProgram(parts.dot)
        gl.bindVertexArray(parts.dotLayout)
        gl.bindBuffer(gl.ARRAY_BUFFER, parts.dotBuffer)
        gl.bufferData(gl.ARRAY_BUFFER, dots.subarray(0, dotCount * PER_DOT), gl.STREAM_DRAW)
        gl.uniform2f(inDot.size, width, height)
        gl.uniform1f(inDot.scale, scale)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dotCount)
        dotCount = 0
      }
    },
    /** Gives back what it took. The canvas can be used again afterwards, so the graphics card stays with it. */
    stop() {
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      gl.deleteProgram(parts.star)
      gl.deleteProgram(parts.dot)
      gl.deleteBuffer(parts.starBuffer)
      gl.deleteBuffer(parts.dotBuffer)
      gl.deleteVertexArray(parts.starLayout)
      gl.deleteVertexArray(parts.dotLayout)
      gl.deleteTexture(parts.texture)
    },
  }
}
