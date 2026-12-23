import { WINNERS } from '../content/projects'

/** The two projects that won, each with a moving picture from its own page. */
export default function Winners() {
  return (
    <section className="winners" id="winners" tabIndex={-1} aria-labelledby="winners-title">
      <h2 className="visually-hidden" id="winners-title">
        Projects that won
      </h2>
      {WINNERS.map((project) => (
        <article key={project.name} className="box winner">
          {/* The picture is a second way to the same page, so screen readers and the Tab key skip it. */}
          <a className="winner-picture" href={project.href} tabIndex={-1} aria-hidden="true">
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet={`/images/projects/${project.picture}.png`} />
              <img src={`/images/projects/${project.picture}.webp`} width={300} height={114} alt="" />
            </picture>
            <span className="winner-prize">{project.prize}</span>
          </a>
          <div className="winner-words">
            <h3>
              <a href={project.href}>{project.name}</a>
            </h3>
            <p className="note-meta">
              <span className="visually-hidden">{project.prize}, </span>
              {project.where}
            </p>
            <p>{project.text}</p>
            <p className="winner-go">
              <a className="pixel-action" href={project.href}>
                {project.link}
              </a>
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}
