import { GAS, GRID, HAZE, grid, type DustScene } from './dustPaint'
import { linkProgram, readByCell } from './graphicsCard'
import type { Rgb } from './pixels'

// Paints the clouds of star dust on the graphics card, which is fast enough to do it again and again. That is how the
// clouds roll. These are the formulas of dustPaint.ts once more, in the language of the graphics card, and one thing
// more: slow waves of light that pass over the clouds.

const VERTEX = `#version 300 es
void main() {
  // One triangle that covers the whole picture.
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

uniform sampler2D uGrid;
/** For each column: where the clouds begin, how far they can swell, and where the light of the gas ends. */
uniform sampler2D uColumns;
uniform vec2 uSize;
uniform float uGrain;
uniform float uScale;
/** The words of the footer: their top, left and right. */
uniform vec3 uWords;
uniform bool uGas;
uniform vec3 uColors[7];
uniform int uColorCount;
uniform vec3 uHaze;
uniform float uTexture;
uniform float uWind;
uniform float uRoll;
uniform float uTime;
uniform float uLight;
out vec4 result;

float at(int x, int y) {
  return texelFetch(uGrid, ivec2(x & ${GRID - 1}, y & ${GRID - 1}), 0).r;
}

float noise(float x, float y) {
  vec2 cell = floor(vec2(x, y));
  vec2 inside = vec2(x, y) - cell;
  vec2 u = inside * inside * (3.0 - 2.0 * inside);
  ivec2 i = ivec2(cell);
  return mix(mix(at(i.x, i.y), at(i.x + 1, i.y), u.x), mix(at(i.x, i.y + 1), at(i.x + 1, i.y + 1), u.x), u.y);
}

float wisps(float x, float y) {
  return 0.5 * noise(x, y) +
    0.27 * noise(x * 2.1, y * 2.1) +
    0.15 * noise(x * 4.3, y * 4.3) +
    0.08 * noise(x * 9.0, y * 9.0);
}

float billows(float x, float y) {
  return 0.58 * abs(noise(x, y) * 2.0 - 1.0) +
    0.28 * abs(noise(x * 2.1 + 5.0, y * 2.1) * 2.0 - 1.0) +
    0.14 * abs(noise(x * 4.4, y * 4.4 + 9.0) * 2.0 - 1.0);
}

const float BAYER[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
float bayer(int x, int y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16.0;
}

float ease(float value) {
  value = clamp(value, 0.0, 1.0);
  return value * value * (3.0 - 2.0 * value);
}

vec3 tone(float brightness, int x, int y) {
  float place = clamp(brightness, 0.0, 1.0) * float(uColorCount - 1);
  return uColors[min(uColorCount - 1, int(floor(place)) + (fract(place) > bayer(x, y) ? 1 : 0))];
}

float thickness(float x, float y, float pushed) {
  vec4 column = texelFetch(uColumns, ivec2(int(x), 0), 0);
  float size = uGrain * 1.75;
  float across = (x * 0.83 + y * 0.6) * size + pushed * 1.3 + uTexture + uRoll * uWind;
  float down = (y * 0.88 - x * 0.55) * size + pushed * 1.1 + uTexture - uRoll * uWind * 0.66;
  return (y - column.x) / column.y + (billows(across, down) - 0.3) * 2.6;
}

vec4 dust(float x, float y) {
  float W = uSize.x;
  float pushed = wisps(x * uGrain * 0.9 + uTexture + uRoll * 0.3, y * uGrain * 0.9 + uTexture + uRoll * 0.22);
  float thick = thickness(x, y, pushed);
  if (thick <= 0.0) return vec4(0.0);
  float towardLight = clamp(x + floor(3.0 * clamp((W / 2.0 - x) / (W * 0.12), -1.0, 1.0) + 0.5), 0.0, W - 1.0);
  float facing = clamp((thick - thickness(towardLight, y - 4.0, pushed)) * 1.15 + 0.1, 0.0, 1.0);
  float lit = exp(-thick * 3.4) * 0.5 + exp(-thick * 0.62) * facing * 0.95;
  float across = ease(1.0 - max(max(uWords.y - x, x - uWords.z), 0.0) / (uSize.y * 0.12));
  float behindWords = across * ease((y - uWords.x + 34.0 / uScale) / (26.0 / uScale));
  // The waves of light. Behind the words of the footer there are none.
  float wave = noise(x * uGrain * 0.8 + 40.0, y * uGrain * 0.55 + uTime * 0.13) * 0.65 +
    noise(x * uGrain * 1.7 - uTime * 0.09, y * uGrain * 1.2 + 70.0) * 0.35;
  lit *= 1.0 + uLight * (1.0 - behindWords) * (ease((wave - 0.5) * 1.7 + 0.5) * 0.75 - 0.4);
  return vec4(tone((0.1 + lit) * (1.0 - 0.62 * behindWords), int(x), int(y)), 1.0);
}

vec4 gas(float x, float y) {
  float W = uSize.x;
  float H = uSize.y;
  float above = max(0.0, texelFetch(uColumns, ivec2(int(x), 0), 0).z - y) / H;
  float bend = wisps(x * uGrain * 0.6 + 7.0 + uRoll * 0.3, y * uGrain * 0.6 + 33.0 + uRoll * 0.5);
  float wisp = wisps(x * uGrain * 0.55 + bend * 2.2 + 50.0, y * uGrain * 0.85 + bend * 1.4 + 50.0 + uRoll * 0.5);
  float cover = clamp(exp(-above * 2.9) * 1.25 + (wisp - 0.5) * 0.5, 0.0, 1.0) * ease(y / (H * 0.3));
  float alpha = min(1.0, floor(cover * 10.0 + bayer(int(x) + 1, int(y) + 3)) / 10.0);
  if (alpha <= 0.0) return vec4(0.0);
  vec3 color = tone(exp(-above * 2.6) * 0.98 * clamp(wisp * 2.3 - 0.4, 0.0, 1.0), int(x), int(y));
  float lean = (x / W - 0.5) * 2.4 * y * uGrain * 1.5;
  float thread = noise(x * uGrain * 4.2 + lean, y * uGrain * 0.9 + bend * 2.0 + uRoll * 1.6);
  float warmth = exp(-above * 9.0) * clamp(thread * 1.5 - 0.25, 0.0, 1.0);
  float warm = floor(warmth * 5.6 + bayer(int(x) + 2, int(y) + 1)) / 9.0;
  return vec4(mix(color, uHaze, max(0.0, warm)) * alpha, alpha);
}

void main() {
  // The graphics card counts rows from the bottom.
  float x = floor(gl_FragCoord.x);
  float y = uSize.y - 1.0 - floor(gl_FragCoord.y);
  result = uGas ? gas(x, y) : dust(x, y);
}`

const share = (color: Rgb) => color.map((part) => part / 255)

/** How the clouds are at one moment. */
export type Moment = {
  /** How far they have rolled. */
  roll: number
  /** The age of the waves of light, in seconds, and how strong they are, from 0 to 1. */
  time: number
  light: number
}

/** Gets the graphics card ready, or returns null where there is none, or only a slow stand-in for one. */
export function createLiveDust() {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, failIfMajorPerformanceCaveat: true })
  if (!gl) return null
  const program = linkProgram(gl, VERTEX, FRAGMENT)
  /** Tells whether the browser is done with that, without waiting for it. Not every browser can tell. */
  const progress = gl.getExtension('KHR_parallel_shader_compile')

  let fitted: DustScene | null = null
  /** For each row of clouds what the graphics card has to know about its columns. */
  let columns: WebGLTexture[] = []
  const places = new Map<string, WebGLUniformLocation | null>()
  const place = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
    return places.get(name) ?? null
  }

  /** Hands the graphics card a table of numbers. */
  const table = (width: number, height: number, inner: number, format: number, data: Float32Array) => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, width, height, 0, format, gl.FLOAT, data)
    readByCell(gl)
    return texture
  }

  const fit = (scene: DustScene) => {
    const { W, H, grain, view, far, near, glow } = scene
    if (!fitted) {
      gl.useProgram(program)
      gl.activeTexture(gl.TEXTURE0)
      table(GRID, GRID, gl.R32F, gl.RED, grid)
      gl.uniform1i(place('uGrid'), 0)
      gl.uniform1i(place('uColumns'), 1)
      gl.uniform3fv(place('uHaze'), share(HAZE))
      gl.activeTexture(gl.TEXTURE1)
    }
    fitted = scene
    canvas.width = W
    canvas.height = H
    gl.viewport(0, 0, W, H)
    columns.forEach((texture) => gl.deleteTexture(texture))
    columns = [far, near].map(({ top, swell }) => {
      const data = new Float32Array(W * 4)
      for (let x = 0; x < W; x++) data.set([top[x], swell[x], glow[x]], x * 4)
      return table(W, 1, gl.RGBA32F, gl.RGBA, data)
    })
    gl.uniform2f(place('uSize'), W, H)
    gl.uniform1f(place('uGrain'), grain)
    gl.uniform1f(place('uScale'), view.scale)
    gl.uniform3f(
      place('uWords'),
      H - view.words.top / view.scale,
      view.words.left / view.scale,
      view.words.right / view.scale,
    )
  }

  /**
   * Paints one of the three pictures of a scene, counted as in its `paint`. The canvas it returns is good until the
   * next one. Returns null if the graphics card has given up.
   */
  const paint = (scene: DustScene, layer: number, { roll, time, light }: Moment) => {
    if (gl.isContextLost() || (!fitted && !gl.getProgramParameter(program, gl.LINK_STATUS))) return null
    if (fitted !== scene) fit(scene)
    const row = layer === 2 ? scene.near : scene.far
    const colors = layer === 0 ? GAS : row.colors
    gl.bindTexture(gl.TEXTURE_2D, columns[layer === 2 ? 1 : 0])
    gl.uniform1i(place('uGas'), layer === 0 ? 1 : 0)
    gl.uniform3fv(place('uColors'), colors.flatMap(share))
    gl.uniform1i(place('uColorCount'), colors.length)
    gl.uniform1f(place('uTexture'), row.texture)
    gl.uniform1f(place('uWind'), row.wind)
    gl.uniform1f(place('uRoll'), roll)
    gl.uniform1f(place('uTime'), time)
    gl.uniform1f(place('uLight'), light)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return canvas
  }

  return {
    paint,
    /**
     * Gets everything ready for a scene ahead of time, because the first painting takes far longer than the others and
     * would hold up the page. Returns false as long as the browser is still busy with the program.
     */
    warmUp(scene: DustScene) {
      if (progress && !gl.isContextLost() && !gl.getProgramParameter(program, progress.COMPLETION_STATUS_KHR))
        return false
      paint(scene, 0, { roll: 0, time: 0, light: 0 })
      return true
    },
    stop() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
