/* The page around the picture: scrolling, Play, the chapters and the texts. Scrolling chooses the moment, and the
   picture is drawn again for it, so the story runs forwards, backwards and at any speed. */
import { clamp, ramp } from './kit.js'
import { render } from './journey.js'
import { LAST } from './story.js'

const STEP = 1350 // how far you scroll from one stop to the next
const LETTERS = 22 // how many letters people read in a second
const SHOWN = 0.43 // a text is there this long before its stop and after it
const BETWEEN = 1.3 // seconds that Play takes from one text to the next

const byId = (id) => document.getElementById(id)
const stage = byId('stage')
const runway = byId('runway')
const play = byId('play')
const [far, front] = [byId('far'), byId('front')].map((canvas) => canvas.getContext('2d'))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const texts = [...document.querySelectorAll('#story section')].map((el, stop) => ({
  el,
  stop,
  seconds: Math.max(5, el.innerText.length / LETTERS),
}))
// The chapters are links to texts. A chapter lasts until the next one starts.
const chapters = [...document.querySelectorAll('#chapters a')].map((el) => ({
  el,
  bar: el.querySelector('i'),
  from: texts.find((text) => '#' + text.el.id == el.hash).stop - 0.5,
}))
chapters.forEach((chapter, i) => (chapter.to = chapters[i + 1]?.from ?? LAST + 0.5))

let u = 0 // the moment on screen
let glide = 0 // between u and where the page is scrolled to: easing twice makes a flick of the wheel start softly too
let seconds = 3 // for what moves by itself
let playing = false
let paused = false // with the Pause button, which stops everything, until the page is scrolled
let speed = 0 // of Play, in stops a second
let last = 0
let put = 0 // where Play last put the page
let drawn = null
let skipped = false

const jump = (to) => {
  u = glide = clamp(to, 0, LAST)
  scrollTo(0, u * STEP)
  put = scrollY
}
const setPlaying = (on) => {
  playing = on
  paused = false
  speed = 0
  play.textContent = on ? 'Pause' : 'Play'
}
const goTo = (stop) => {
  setPlaying(false)
  jump(stop)
}

// Play stays longer where there is more to read.
const pace = () => {
  const text = texts[Math.round(u)]
  return Math.abs(u - text.stop) < SHOWN ? (SHOWN * 2) / text.seconds : (1 - SHOWN * 2) / BETWEEN
}

function showTexts() {
  for (const text of texts) {
    // The last one stays, and scrolls away together with the picture.
    const away = text.stop == LAST ? text.stop - u : Math.abs(u - text.stop)
    const strength = clamp((SHOWN - away) / 0.1)
    if (strength) text.el.style.transform = calm ? '' : `translateY(${Math.round((u - text.stop) * -26)}px)`
    if (strength == text.strength) continue
    text.strength = strength
    text.el.style.opacity = strength
    text.el.classList.toggle('on', strength > 0.5)
  }
  for (const chapter of chapters) {
    const { el, bar, from, to } = chapter
    el.classList.toggle('on', u >= from && (u < to || to > LAST))
    const played = ramp(u, Math.max(0, from), Math.min(LAST, to))
    if (played == chapter.played) continue
    chapter.played = played
    bar.style.setProperty('--played', played)
  }
  document.body.classList.toggle('ending', u > LAST - 0.5)
}

// One pixel of the drawing is a whole number of pixels on the screen, so the picture is about 220 of them tall.
function draw() {
  const wide = stage.clientWidth
  const high = stage.clientHeight
  const tall = Math.round(high / 222)
  const size = Math.max(2, wide < high ? Math.min(tall, Math.round(wide / 190)) : tall)
  const w = Math.ceil(wide / size) + 1 // one more, because the front is pushed to the left
  const h = Math.ceil(high / size)
  const now = [u, seconds, size, w, h].join()
  if (now == drawn) return
  drawn = now
  for (const { canvas } of [far, front]) {
    if (canvas.width != w || canvas.height != h) {
      canvas.width = w
      canvas.height = h
    }
    canvas.style.width = w * size + 'px'
    canvas.style.height = h * size + 'px'
  }
  const rest = render(far, front, w, h, u, seconds)
  front.canvas.style.transform = `translateX(${-Math.round(rest * size * devicePixelRatio) / devicePixelRatio}px)`
  showTexts()
}

function frame(ms) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.1, (ms - last) / 1000 || 0)
  last = ms
  const goal = clamp(scrollY / STEP, 0, LAST)
  // Someone took hold of the scroll bar, or searched the page.
  if ((playing || paused) && Math.abs(scrollY - put) > 3) setPlaying(false)
  if (playing) {
    speed += (pace() - speed) * (1 - Math.exp(-dt * 3))
    jump(u + speed * dt)
    if (u >= LAST) setPlaying(false)
  } else if (!paused) {
    const part = 1 - Math.exp(-dt * 13)
    glide += (goal - glide) * part
    u += (glide - u) * part
    const near = Math.abs(goal - u) + Math.abs(goal - glide) < 0.0004
    // After a leap, such as the End key or a reload, cut straight there instead of racing past everything.
    if (calm || near || Math.abs(goal - u) > 1.6) u = glide = goal
  }
  // Out of sight, below, while somebody reads the part for engineers.
  if (scrollY > runway.offsetHeight) return
  if (!calm && !paused) seconds += dt
  // While you stand still, half the pictures are enough.
  skipped = !skipped && !playing && u == goal && drawn != null
  if (!skipped) draw()
}

play.onclick = () => {
  const on = !playing
  if (on && u >= LAST - 0.01) jump(0)
  put = scrollY
  setPlaying(on)
  paused = !on
}

for (const event of ['wheel', 'touchmove'])
  addEventListener(event, () => (playing || paused) && setPlaying(false), { passive: true })
addEventListener('keydown', (e) => {
  const scrolls = /^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key) || (e.key == ' ' && e.target == document.body)
  if (playing && scrolls) setPlaying(false)
})

for (const { el, bar, from, to } of chapters)
  el.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    history.replaceState(null, '', el.hash)
    const place = bar.getBoundingClientRect()
    // A click on the bar itself goes to that point of the chapter. A key press has no place, so it goes to the start.
    const onBar = e.detail && e.clientY < place.bottom + 3
    goTo(onBar ? from + (to - from) * clamp((e.clientX - place.left) / place.width) : from + 0.5)
  }

// A link such as /kkb/#three-boxes opens the story there.
const openHash = () => {
  const text = texts.find(({ el }) => '#' + el.id == location.hash)
  if (text) goTo(text.stop)
  else if (location.hash == '#for-engineers') byId('for-engineers').scrollIntoView()
}
addEventListener('hashchange', openHash)

// Reaching a link with the Tab key brings its text on screen.
byId('story').addEventListener('focusin', (e) => {
  const text = texts.find(({ el }) => el.contains(e.target))
  if (text.strength < 1) goTo(text.stop)
})

runway.style.height = `calc(${LAST * STEP}px + 100vh)`
// After a reload or the Back button the browser returns to where you were.
if (performance.getEntriesByType('navigation')[0]?.type == 'navigate') openHash()
requestAnimationFrame(frame)
