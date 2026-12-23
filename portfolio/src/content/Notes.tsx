import type { ReactNode } from 'react'
import { LINKS } from './profile'
import { MORE_PROJECTS } from './projects'

// The notes about me, for the home page and for /llms.txt.
// Facts come from the résumé (October 2026).

export function HelloNote() {
  return (
    <article className="note note-hello" id="note-hello" tabIndex={-1} aria-labelledby="note-hello-title">
      <h1 id="note-hello-title">Göktürk Batın Dervişoğlu</h1>
      <p className="note-lead">
        I&apos;m an AI engineering student at Istanbul Technical University, working on ML
        systems, speech AI and fast inference. I&apos;m open to internships, ML systems roles and
        research collaborations.
      </p>
      <ul className="note-highlights">
        <li>
          <strong>Up to 1,900× faster</strong> market simulation, with the same result
        </li>
        <li>
          <strong>5.33× faster</strong> prefill than FlashInfer, written in CUDA
        </li>
        <li>
          <strong>1st place twice</strong> in 2026, and 4th at NVIDIA MLSys
        </li>
        <li>
          <strong>Paper accepted</strong> at Agenthon 2026, a NeurIPS workshop
        </li>
      </ul>
      <p className="note-links">
        <a href={LINKS.github}>GitHub</a>
        <a href={LINKS.kaggle}>Kaggle</a>
        <a href={LINKS.linkedin}>LinkedIn</a>
        <a href={LINKS.youtube}>YouTube</a>
        <a href={LINKS.email}>Email</a>
      </p>
    </article>
  )
}

export function NowNote() {
  return (
    <article className="note note-now" id="note-now" tabIndex={-1} aria-labelledby="note-now-title">
      <h2 id="note-now-title">Right now</h2>
      <p>
        I&apos;m building Waifu SpellForge, a card game about anime-style spellcasters. An LLM
        writes each spell card and a text-to-image model paints it, all quantized to fit on a small
        GPU.
      </p>
    </article>
  )
}

export function PapersNote() {
  return (
    <article className="note note-papers" id="note-papers" tabIndex={-1} aria-labelledby="note-papers-title">
      <h2 id="note-papers-title">Paper</h2>
      <h3>Exact First, Then Fast: An Event-for-Event C++ Rebuild of the Agenthon ABIDES Market</h3>
      <p className="note-meta">
        Accepted as a poster at Agenthon 2026: Verifiable AI for Quantitative Finance, a NeurIPS 2026
        workshop in Atlanta, December 12, 2026. Written with Muhammed Faruk Aytin and Muhammed Rüşen
        Birben.
      </p>
      <p>
        We rebuilt the Agenthon ABIDES market in C++ to match the original event for event, and only
        then made it fast. The result is Flash-ABIDES.
      </p>
      <p className="note-links">
        <a href="/exact-first/">See how it works</a>
      </p>
    </article>
  )
}

export function WorkNote() {
  return (
    <article className="note note-work" id="note-work" tabIndex={-1} aria-labelledby="note-work-title">
      <h2 id="note-work-title">Where I&apos;ve worked</h2>
      <h3>Mank Teknoloji</h3>
      <p className="note-meta">AI engineering intern, June to August 2025</p>
      <p>
        I built the preprocessing pipeline for 3.7 TB+ of speech audio, running 2 to 4 times faster
        than real time, and fixed broken metadata in 23% of a 500K-sample dataset. I fine-tuned XTTS
        for a single voice, improving both similarity and speed, and set up CosyVoice2 fine-tuning
        for multi-speaker voices.
      </p>
      <h3>Garanti BBVA AI Factory</h3>
      <p className="note-meta">AI research intern, July 2024</p>
      <p>
        I compared BERTurk and mT5 for predicting customer satisfaction from Turkish banking text,
        and tested Vision Transformers on financial documents.
      </p>
    </article>
  )
}

/** The smaller projects. The two that won have a place of their own on the page (Winners.tsx). */
export function BuiltNote() {
  return (
    <article className="note note-built" id="note-built" tabIndex={-1} aria-labelledby="note-built-title">
      <h2 id="note-built-title">More things I&apos;ve built</h2>
      <div className="note-projects">
        {MORE_PROJECTS.map((project) => (
          <section key={project.name}>
            <h3>{project.name}</h3>
            <p>{project.text}</p>
            {project.links.length > 0 && (
              <p className="note-links">
                {project.links.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </p>
            )}
          </section>
        ))}
      </div>
    </article>
  )
}

type StudyNoteProps = {
  /** The word "Turkish", for a page that wants to make something of it. */
  turkish?: ReactNode
}

export function StudyNote({ turkish = 'Turkish' }: StudyNoteProps) {
  return (
    <article className="note note-study" id="note-study" tabIndex={-1} aria-labelledby="note-study-title">
      <h2 id="note-study-title">Study and skills</h2>
      <h3>Istanbul Technical University</h3>
      <p className="note-meta">
        B.S. in AI and Data Engineering, 2022 to 2027, with the ITU Development Foundation
        scholarship
      </p>
      <h3>University of Waterloo</h3>
      <p className="note-meta">
        Exchange term in computer science, September 2025 to January 2026: operating systems,
        distributed computing, and concurrency
      </p>
      <dl className="note-toolbox-list">
        <dt>Languages</dt>
        <dd>Python, C++, CUDA, Triton, Mojo, SQL</dd>
        <dt>Tools and methods</dt>
        <dd>PyTorch, fine-tuning, RAG, MLOps</dd>
        <dt>Fields</dt>
        <dd>Speech, NLP, computer vision, generative AI</dd>
        <dt>Systems</dt>
        <dd>Fast inference, concurrency, RDMA, Linux</dd>
      </dl>
      <p>I speak {turkish} and English, and I&apos;m learning Japanese and Chinese.</p>
    </article>
  )
}

export function ContactNote() {
  return (
    <article className="note note-contact" id="note-contact" tabIndex={-1} aria-labelledby="note-contact-title">
      <h2 id="note-contact-title">Write to me</h2>
      <p>
        I&apos;m open to research collaborations, internships and ML systems roles. Email is the
        fastest way to reach me.
      </p>
      <p className="note-links">
        <a href={LINKS.email}>dervisoglu21@itu.edu.tr</a>
        <a href={LINKS.linkedin}>LinkedIn</a>
        <a href={LINKS.github}>GitHub</a>
        <a href={LINKS.kaggle}>Kaggle</a>
        <a href={LINKS.youtube}>YouTube</a>
      </p>
    </article>
  )
}
