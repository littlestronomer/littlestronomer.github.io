import { useEffect, useRef, useState } from 'react'
import { SKY_HEIGHT, SKY_WIDTH, startSky, type Racer } from './marketSky'
import { prefersReducedMotion, whileVisible } from './pixels'

const FAST: Racer = { name: 'Flash-ABIDES', seconds: 0.032, star: '#8fd4ff', bright: '#edf8ff', big: false, seed: 0.6 }
const SLOW: Racer = { name: 'ABIDES', seconds: 60, star: '#ff944d', bright: '#ffe0c4', big: true, seed: 2.7 }

const markets = (racer: Racer, seconds: number) => Math.floor(seconds / racer.seconds)

// How far apart 32 milliseconds and a minute are, shown as two skies that fill with stars. The
// page works the stars out from the measured times; it does not run the simulators.
export default function TwoSkies() {
  const fast = useRef<HTMLCanvasElement>(null)
  const slow = useRef<HTMLCanvasElement>(null)
  /** Seconds since the page was opened, or null before the page runs. */
  const [seconds, setSeconds] = useState<number | null>(null)
  const [still, setStill] = useState(false)

  useEffect(() => {
    if (!fast.current || !slow.current) return
    const fillFast = startSky(fast.current, FAST)
    const fillSlow = startSky(slow.current, SLOW)
    const show = (now: number) => {
      fillFast(markets(FAST, now))
      fillSlow(markets(SLOW, now))
      setSeconds(now)
    }
    // Without motion the skies show how things stand after a minute.
    if (prefersReducedMotion()) {
      setStill(true)
      show(SLOW.seconds)
      return
    }
    return whileVisible(fast.current, 10, (now) => show(now / 1000))
  }, [])

  const count = (racer: Racer) => (seconds === null ? '–' : markets(racer, seconds).toLocaleString('en'))

  return (
    <section className="box skies-box" aria-labelledby="skies-title">
      <h2 id="skies-title">Every star, a market</h2>
      <p>
        Say two programs {still ? 'ran for one minute' : 'set off when you opened this page'}, each
        simulating the same busy market again and again. Every star is one market finished.
      </p>
      <figure className="sky-fast">
        <canvas ref={fast} width={SKY_WIDTH} height={SKY_HEIGHT} aria-hidden="true" />
        <figcaption>
          {FAST.name} <b>{count(FAST)}</b>
        </figcaption>
      </figure>
      <figure className="sky-slow">
        <canvas ref={slow} width={SKY_WIDTH} height={SKY_HEIGHT} aria-hidden="true" />
        <figcaption>
          {SLOW.name} <b>{count(SLOW)}</b>
        </figcaption>
        {/* How far ABIDES is with the market it is on. */}
        {!still && (
          <span className="sky-progress" aria-hidden="true">
            <span style={{ width: `${(((seconds ?? 0) % SLOW.seconds) / SLOW.seconds) * 100}%` }} />
          </span>
        )}
      </figure>
      <p className="skies-note">
        One market takes ABIDES about a minute and ours 32 milliseconds, with the same result.{' '}
        <a href="/exact-first/">See why</a>
      </p>
    </section>
  )
}
