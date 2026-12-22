/* The page around the film: scrolling, Play, the chapters and the captions. Scrolling chooses the moment, and the
   picture is drawn again for it, so the film runs forwards, backwards and at any speed. */
import { captions, filmTime, LENGTH, pace, realTime } from './clock.js'
import { calm, clamp, ease, ramp } from './engine.js'
import { render, warmUp } from './journey.js'
import { END, START } from './road.js'

const PX = 68 // how far you scroll for one second of film as it plays
const byId = (id) => document.getElementById(id)
const runway = byId('runway')
const picture = byId('picture')
const play = byId('play')
const pen = picture.getContext('2d')

// The chapters are links to captions. A chapter lasts until the next one starts.
const chapters = [...document.querySelectorAll('#chapters a')].map((el, i) => ({
  el,
  bar: el.querySelector('i'),
  from: i ? captions.find((c) => '#' + c.el.id == el.hash).from : START,
}))
chapters.forEach((c, i) => {
  c.to = chapters[i + 1]?.from ?? END
  c.el.style.flexGrow = realTime(c.to) - realTime(c.from)
})

let t = START // the moment on screen
let glide = START // between t and where the page is scrolled to: easing twice makes a flick of the wheel start softly too
let playing = false
let last = 0
let put = 0 // where Play last put the page
let drawn = null

const jump = (to) => {
  t = glide = clamp(to, START, END)
  scrollTo(0, realTime(t) * PX)
  put = scrollY
}

const setPlaying = (on) => {
  playing = on
  play.textContent = on ? 'Pause' : 'Play'
}

// Far enough in for the caption to have faded in.
const openCaption = (c) => jump(c.from + 0.35)

function showCaptions() {
  for (const c of captions) {
    const a = ease(ramp(t, c.from, c.from + 0.3)) * (1 - ease(ramp(t, c.to - 0.25, c.to)))
    if (a == c.shown) continue
    c.shown = a
    c.el.style.opacity = a
    c.el.classList.toggle('on', a > 0.5)
  }
  for (const c of chapters) {
    c.el.classList.toggle('on', t >= c.from && (t < c.to || c.to == END))
    const p = clamp((realTime(t) - realTime(c.from)) / (realTime(c.to) - realTime(c.from)))
    if (p == c.played) continue
    c.played = p
    c.bar.style.setProperty('--played', p)
  }
  // Near the end the last caption is tied to the picture, so that both scroll away together under the text below.
  document.body.classList.toggle('ending', t > END - 1)
}

// One pixel of the drawing is a whole number of pixels on the screen, so the picture is about 270 of them tall.
function draw() {
  const size = Math.max(1, Math.round(innerHeight / (innerWidth < innerHeight ? 420 : 270)))
  const w = Math.ceil(innerWidth / size)
  const h = Math.ceil(innerHeight / size)
  const now = [t, size, w, h].join()
  if (now == drawn) return false
  drawn = now
  if (picture.width != w || picture.height != h) {
    picture.width = w
    picture.height = h
  }
  picture.style.width = w * size + 'px'
  picture.style.height = h * size + 'px'
  render(pen, w, h, Math.min(t, END - 0.02))
  showCaptions()
  return true
}

function frame(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000 || 0)
  last = ms
  // Someone took hold of the scroll bar, or searched the page.
  if (playing && Math.abs(scrollY - put) > 3) setPlaying(false)
  if (playing) {
    jump(t + dt * pace(t))
    if (t >= END) setPlaying(false)
  } else {
    const goal = filmTime(scrollY / PX)
    const k = 1 - Math.exp(-dt * 13)
    glide += (goal - glide) * k
    t += (glide - t) * k
    const near = Math.abs(goal - t) + Math.abs(goal - glide) < 0.0005
    // After a leap, such as the End key or a reload, cut straight there instead of racing through the film.
    const leap = Math.abs(scrollY / PX - realTime(t)) > 22
    if (calm || near || leap) t = glide = goal
  }
  // While nothing moves, use the time to make drawings that will be needed later.
  if (!draw()) warmUp()
  requestAnimationFrame(frame)
}

play.onclick = () => {
  if (!playing && t >= END - 0.05) jump(START)
  put = scrollY
  setPlaying(!playing)
}

for (const event of ['wheel', 'touchmove'])
  addEventListener(event, () => playing && setPlaying(false), { passive: true })
addEventListener('keydown', (e) => {
  const scrolls = /^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key) || (e.key == ' ' && e.target == document.body)
  if (playing && scrolls) setPlaying(false)
})

for (const c of chapters)
  c.el.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    history.replaceState(null, '', c.el.hash)
    const box = c.bar.getBoundingClientRect()
    // A click on the bar itself goes to that point of the chapter. A key press has no place, so it goes to the start.
    if (e.detail && e.clientY > box.top - 3)
      jump(filmTime(realTime(c.from) + (realTime(c.to) - realTime(c.from)) * clamp((e.clientX - box.left) / box.width)))
    else openCaption(captions.find((x) => '#' + x.el.id == c.el.hash))
  }

// A link such as /exact-first/#a-timing-wheel opens the film there.
const openHash = () => {
  const c = captions.find((x) => '#' + x.el.id == location.hash)
  if (c) openCaption(c)
  else if (location.hash == '#for-engineers') byId('for-engineers').scrollIntoView()
}

addEventListener('hashchange', openHash)

// Reaching a link with the Tab key brings its caption on screen.
byId('captions').addEventListener('focusin', (e) => {
  const c = captions.find((x) => x.el.contains(e.target))
  if (c.shown < 1) jump(Math.min(c.to - 0.5, END))
})

runway.style.height = `calc(${LENGTH * PX}px + 100vh)`
// After a reload or the Back button the browser returns to where you were.
if (performance.getEntriesByType('navigation')[0]?.type == 'navigate') openHash()

// The signs are drawn with the page's font, so wait for it, but not forever.
const font = document.fonts.load("20px 'Abides Pixel'").catch(() => {})
Promise.race([font, new Promise((done) => setTimeout(done, 3000))]).then(() => requestAnimationFrame(frame))
