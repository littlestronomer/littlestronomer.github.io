// The things I've built, for the home page and for /llms.txt.

export type Link = { label: string; href: string }

type Winner = {
  name: string
  /** The project's own page. */
  href: string
  /** Its moving picture, in public/images/projects (scripts/make_project_pictures.py records them). */
  picture: string
  prize: string
  where: string
  text: string
  link: string
}

/** The two projects that won, shown first and large. */
export const WINNERS: Winner[] = [
  {
    name: 'Flash-ABIDES',
    href: '/exact-first/',
    picture: 'flash-abides',
    prize: '1st of 55 teams',
    where: 'Agenthon 2026, Track 3',
    text:
      'A stock market simulator that gives exactly the same result as the original and runs up to 1,900 times faster.',
    link: 'Watch how it works',
  },
  {
    name: 'A data agent for Turkish finance',
    href: '/kkb/',
    picture: 'kkb',
    prize: '1st place',
    where: 'KKB Hackathon, 2026',
    text: 'An agent with 45 tools that answers questions about the Turkish economy from 13 million rows of data.',
    link: 'Follow one question',
  },
]

type Project = { name: string; text: string; links: Link[] }

export const MORE_PROJECTS: Project[] = [
  {
    name: 'Gated DeltaNet on the GPU',
    text: 'Separate CUDA paths for decoding and prefill, 1.07× and 5.33× faster than FlashInfer.',
    links: [{ label: 'Code', href: 'https://github.com/littlestronomer/mlsys26-track-c-rf' }],
  },
  {
    name: 'Antimicrobial peptides',
    text:
      'Two small language models design 50,000 peptides and a selector ranks the best 100, for the AMP Challenge 2027.',
    links: [{ label: 'Code', href: 'https://github.com/littlestronomer/amp_challenge_2027' }],
  },
  {
    name: 'Making diffusion models forget',
    text: 'Removes chosen people, objects and colors from an image model, following Forget-Me-Not.',
    links: [
      { label: 'Code', href: 'https://github.com/littlestronomer/AIzheimer' },
      { label: 'Intro video (a parody)', href: 'https://www.youtube.com/watch?v=kRVybM5KQ3g' },
    ],
  },
  {
    name: 'Lang Segment Anything',
    text: 'My merged pull request lets this 2.6K-star open-source project run fully offline.',
    links: [{ label: 'Pull request', href: 'https://github.com/luca-medeiros/lang-segment-anything/pull/105' }],
  },
  {
    name: 'Idiom detection',
    text: 'Finds idioms in Turkish and Italian sentences with BERT and RoBERTa, at an F1 of 0.92.',
    links: [{ label: 'Code', href: 'https://github.com/littlestronomer/YZV405_2425_150200311_150210307' }],
  },
  {
    name: 'Live speaker diarization',
    text: 'Real-time transcription that tells speakers apart, sped up with quantization and PyTorch Dynamo.',
    links: [],
  },
]
