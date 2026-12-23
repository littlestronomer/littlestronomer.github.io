import { useEffect, useRef, useState } from 'react'
import { AWARDS, type Award } from '../content/awards'
import { drawTrophy } from './trophies'

/** How many screen pixels one pixel of a trophy takes. */
const SCALE = 3
/** The cursor has to rest on a trophy this long, so that on its way to a link it changes nothing. */
const REST_MS = 140

function Trophy({ award }: { award: Award }) {
  const { width, height, paths } = drawTrophy(award)
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width * SCALE}
      height={height * SCALE}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* The number is drawn last, on top of the metal. */}
      {paths.map(([color, path]) => (
        <path key={color} fill={color} d={path} />
      ))}
    </svg>
  )
}

/** My results in competitions, as cups and medals. Pointing at one, or pressing it, tells its story. */
export default function TrophyShelf() {
  const [chosen, setChosen] = useState(AWARDS[0][0])
  const resting = useRef(0)
  const leave = () => window.clearTimeout(resting.current)
  const point = (award: Award) => {
    leave()
    resting.current = window.setTimeout(() => setChosen(award), REST_MS)
  }
  useEffect(() => () => window.clearTimeout(resting.current), [])

  return (
    <section className="box shelf-box" id="awards" tabIndex={-1} aria-labelledby="shelf-title">
      <h2 id="shelf-title">Trophy shelf</h2>
      {AWARDS.map((board, i) => (
        <ul key={i} className="shelf">
          {board.map((award) => (
            <li key={award.event}>
              <button
                type="button"
                aria-pressed={award === chosen}
                aria-label={`${award.place}, ${award.event}`}
                onClick={() => setChosen(award)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && point(award)}
                onPointerLeave={leave}
              >
                <span>{award.label}</span>
                <Trophy award={award} />
              </button>
            </li>
          ))}
        </ul>
      ))}
      {/* The stories share one place, as tall as the longest, so the box never changes size. */}
      <div className="same-room shelf-story" aria-live="polite">
        {AWARDS.flat().map((award) => (
          <div key={award.event} className={award === chosen ? 'is-shown' : undefined}>
            <h3>
              <span className="visually-hidden">{award.place}, </span>
              {award.event}
            </h3>
            <p>
              {award.story}
              {award.links.map((link) => (
                <span key={link.href}>
                  {' '}
                  <a href={link.href}>{link.label}</a>
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
