import { LINKS } from './profile'
import type { Link } from './projects'

export type Award = {
  /** What stands on the shelf: a cup, a medal, or a chip for the GPU competition. */
  shape: 'cup' | 'medal' | 'chip'
  metal: 'gold' | 'silver' | 'bronze'
  /** The number written on it. */
  number?: 1 | 2 | 3 | 4
  /** The few words above it, and the same said in full. */
  label: string
  place: string
  event: string
  story: string
  links: Link[]
}

/** My results in competitions, one list for each board of the shelf, the best on top. */
export const AWARDS: Award[][] = [
  [
    {
      shape: 'cup',
      metal: 'gold',
      number: 1,
      label: '1st of 55',
      place: '1st of 55 teams',
      event: 'Agenthon 2026, Track 3',
      story: 'Flash-ABIDES, with Muhammed Faruk Aytin and Muhammed Rüşen Birben, as team “recently rejected”.',
      links: [{ label: 'See the project', href: '/exact-first/' }],
    },
    {
      shape: 'cup',
      metal: 'gold',
      number: 1,
      label: '1st place',
      place: '1st place',
      event: 'KKB Hackathon, 2026',
      story: 'A data agent for Turkish finance, with Ahmet Selim Özel and Alihan Esen.',
      links: [{ label: 'See the project', href: '/kkb/' }],
    },
  ],
  [
    {
      shape: 'chip',
      metal: 'gold',
      number: 4,
      label: '4th place',
      place: '4th place',
      event: 'NVIDIA MLSys Competition, 2026',
      story: 'The Gated DeltaNet track: a prefill 5.33 times faster than FlashInfer, in CUDA.',
      links: [{ label: 'Code', href: 'https://github.com/littlestronomer/mlsys26-track-c-rf' }],
    },
    {
      shape: 'medal',
      metal: 'silver',
      label: 'Silver',
      place: 'Silver medal',
      event: 'Kaggle, Hull Tactical, 2026',
      story: 'Market prediction, 97th of 3,677 teams.',
      links: [{ label: 'My Kaggle profile', href: LINKS.kaggle }],
    },
    {
      shape: 'medal',
      metal: 'bronze',
      label: 'Bronze',
      place: 'Bronze medal',
      event: 'Kaggle, 2026',
      story: 'The Pokémon Company’s PTCG AI Battle Challenge Playground.',
      links: [{ label: 'My Kaggle profile', href: LINKS.kaggle }],
    },
  ],
  [
    {
      shape: 'cup',
      metal: 'silver',
      number: 2,
      label: '2nd of 11',
      place: '2nd of 11 teams',
      event: 'Doping Technology Hackathon, 2025',
      story: 'We turned the Turkish school curriculum into short narrated videos.',
      links: [
        { label: 'Code', href: 'https://github.com/littlestronomer/RAGENGERS3' },
        { label: 'Demo video', href: 'https://youtu.be/w5ZT8bx56E0' },
      ],
    },
    {
      shape: 'cup',
      metal: 'bronze',
      number: 3,
      label: '3rd of 13',
      place: '3rd of 13 teams',
      event: 'T3 AI Hackathon, 2024',
      story: 'Training only Llama 3’s last 8 layers beat both LoRA and full fine-tuning.',
      links: [],
    },
  ],
]
