/* The page around the film: scrolling, Play, the chapters and the captions. Scrolling chooses the moment, and the
   picture is drawn again for it, so the film runs forwards, backwards and at any speed. */
import { anyoneAlive, captions, filmTime, LENGTH, live, pace, realTime } from './clock.js'
import { calm, clamp, ease, ramp } from './engine.js'
import { render, warmUp } from './journey.js'
import { END, START } from './road.js'
import { fastForward, rush, SHORT, shortSeconds, shortTime } from './short.js'
import { follow, hasSound, startSound, stopSound } from './sound.js'

const PX = 68 // how far you scroll for one second of film as it plays
const byId = (id) => document.getElementById(id)
const runway = byId('runway')
const picture = byId('picture')
const play = byId('play')
const shortPlay = byId('short')
const shortName = shortPlay.innerHTML
const bubble = byId('with-sound')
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

// The one-minute version has captions of its own.
const shortCaptions = [...document.querySelectorAll('#short-captions section')].map((el) => ({
  el,
  from: shortSeconds(Number(el.dataset.from)),
  to: shortSeconds(Number(el.dataset.to)),
}))

let t = START // the moment on screen
let glide = START // between t and where the page is scrolled to: easing twice makes a flick of the wheel start softly too
let playing = false
let short = false // the one-minute version is on, playing or paused
let seconds = 0 // how far into it
let last = 0
let put = 0 // where Play last put the page
let drawn = null
let crowded = false // someone in the picture moves by themselves
let paused = false // with the Pause button, which stops them too, until the page is scrolled

// How many seconds of it have been played, in the version that is on.
const played = () => (short ? seconds : realTime(t))

const jump = (to) => {
  t = glide = clamp(to, START, END)
  scrollTo(0, realTime(t) * PX)
  put = scrollY
}

// The speech bubble that says that Play comes with sound, for screen readers too.
const announce = (on) => {
  bubble.hidden = !(hasSound && on)
  play.setAttribute('aria-describedby', bubble.hidden ? '' : bubble.id)
}

const setPlaying = (on, inShort = short) => {
  paused = false
  playing = on
  short = inShort
  play.textContent = on && !short ? 'Pause' : 'Play'
  shortPlay.innerHTML = on && short ? 'Pause' : shortName
  document.body.classList.toggle('short', on && short)
  announce(!on)
  if (on) startSound(short, played())
  else stopSound()
}

// To another place in the film. The one-minute version ends there, and Play goes on.
const goTo = (to) => {
  setPlaying(playing, false)
  jump(to)
}

// Far enough in for the caption to have faded in.
const openCaption = (c) => goTo(c.from < START ? START : filmTime(realTime(c.from) + 0.4))

const show = (c, a) => {
  if (a == c.shown) return
  c.shown = a
  c.el.style.opacity = a
  c.el.classList.toggle('on', a > 0.5)
}
const shown = (now, from, to) => ease(ramp(now, from, from + 0.35)) * (1 - ease(ramp(now, to - 0.3, to)))

function showCaptions() {
  const now = realTime(t)
  for (const c of captions) {
    // The first one is there from the start, and the last one stays.
    const last = c.to > END
    const a = shown(now, c.from < START ? -1 : realTime(c.from), last ? 1e9 : realTime(c.to))
    show(c, short && !last ? 0 : a)
  }
  for (const c of shortCaptions) show(c, short ? shown(seconds, c.from, c.to) : 0)
  // The bubble above Play is there from the start until the first words are gone. After that it comes with the mouse.
  bubble.classList.toggle('on', t < captions[0].to)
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
  const now = [t, size, w, h, short].join()
  const lively = crowded && !paused && scrollY < runway.offsetHeight
  if (now == drawn && !lively) return false
  drawn = now
  if (picture.width != w || picture.height != h) {
    picture.width = w
    picture.height = h
  }
  picture.style.width = w * size + 'px'
  picture.style.height = h * size + 'px'
  render(pen, w, h, Math.min(t, END - 0.02), short ? rush(seconds) : 0)
  if (short) fastForward(seconds)
  crowded = anyoneAlive()
  showCaptions()
  return true
}

function frame(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000 || 0)
  last = ms
  // Someone took hold of the scroll bar, or searched the page.
  if ((playing || short || paused) && Math.abs(scrollY - put) > 3) setPlaying(false, false)
  if (!paused) live(dt)
  // Where the sound is a little ahead or behind, the film makes up for it within a second.
  const step = playing ? Math.max(0, dt + follow(played()) * Math.min(1, dt * 4)) : 0
  if (playing && short) {
    seconds += step
    jump(shortTime(seconds))
    if (seconds >= SHORT) setPlaying(false, false)
  } else if (playing) {
    jump(t + step * pace(t))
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
  const on = !playing || short
  if (on && t >= END - 0.05) jump(START)
  put = scrollY
  setPlaying(on, false)
  paused = !on
}

// It starts from the beginning, or goes on where it was paused.
const playShort = () => {
  if (!short) {
    seconds = 0
    jump(START)
  }
  setPlaying(!(playing && short), true)
  paused = !playing
}
shortPlay.onclick = playShort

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
      goTo(filmTime(realTime(c.from) + (realTime(c.to) - realTime(c.from)) * clamp((e.clientX - box.left) / box.width)))
    else openCaption(captions.find((x) => '#' + x.el.id == c.el.hash))
  }

// A link such as /exact-first/#a-timing-wheel opens the film there.
const openHash = () => {
  const c = captions.find((x) => '#' + x.el.id == location.hash)
  if (c) openCaption(c)
  else if (location.hash == '#in-one-minute') playShort()
  else if (location.hash == '#for-engineers') byId('for-engineers').scrollIntoView()
}

addEventListener('hashchange', openHash)

// Reaching a link with the Tab key brings its caption on screen.
byId('captions').addEventListener('focusin', (e) => {
  const c = captions.find((x) => x.el.contains(e.target))
  if (c.shown < 1) goTo(c.to > END ? END : filmTime(realTime(c.to) - 0.5))
})

announce(true)
document.body.classList.toggle('sound', hasSound)
runway.style.height = `calc(${LENGTH * PX}px + 100vh)`
// After a reload or the Back button the browser returns to where you were.
if (performance.getEntriesByType('navigation')[0]?.type == 'navigate') openHash()

// The signs are drawn with the page's font, so wait for it, but not forever.
const font = document.fonts.load("20px 'Abides Pixel'").catch(() => {})
Promise.race([font, new Promise((done) => setTimeout(done, 3000))]).then(() => requestAnimationFrame(frame))
