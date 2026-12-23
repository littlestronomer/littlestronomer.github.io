/* The sound of the film. It is found by its name in the folder sound/: film.mp3 for the whole film, and short.mp3 for the
   one-minute version (m4a, ogg and wav work too). Each starts and ends with its film. A film without a file is silent,
   and the page then says nothing about sound. */
const files = import.meta.glob('./sound/*.{mp3,m4a,ogg,wav}', { eager: true, query: '?url', import: 'default' })

const track = (name) => {
  const file = Object.keys(files).find((path) => path.startsWith(`./sound/${name}.`))
  if (!file) return null
  const audio = new Audio()
  audio.preload = 'metadata' // the rest is loaded when someone presses Play
  audio.src = files[file]
  return audio
}
const film = track('film')
const minute = track('short')
export const hasSound = Boolean(film)

let now = null // the one that belongs to what is playing

function sound(place) {
  now.currentTime = place
  now.play().catch((e) => {
    // Browsers allow sound only after a click or a key press. A film that a link has started stays silent.
    if (e.name != 'AbortError') now = null
  })
}

export function stopSound() {
  now?.pause()
  now = null
}

// Call it inside the click, with how many seconds of the film have been played.
export function startSound(short, place) {
  const next = short ? minute : film
  if (next != now) stopSound()
  now = next
  follow(place)
}

// Keeps the sound where the film is, and returns how many seconds it is ahead. Small differences are for the film to make
// up, because a jump in the sound can be heard. After a real jump, to another chapter, the sound jumps too.
export function follow(place) {
  if (!now) return 0
  if (place > now.duration - 0.05) {
    now.pause() // it is shorter than the film
    return 0
  }
  if (now.paused) sound(place)
  if (!now || now.readyState < 3 || now.seeking) return 0
  const ahead = now.currentTime - place
  if (Math.abs(ahead) < 0.3) return ahead
  now.currentTime = place
  return 0
}

// The film stands still in a tab that is not on screen. When it is back, follow() starts the sound again.
document.addEventListener('visibilitychange', () => document.hidden && now?.pause())
