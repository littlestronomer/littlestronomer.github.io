# Exact First, Then Fast: project page design

Status: replaced. This describes the first idea, 24 hard cuts with note cards, which Göktürk turned down on
2026-12-22 for one non-stop camera that explains the project as you scroll. What was built is in
`portfolio/exact-first/`, and `docs/exact-first/README.md` describes it.

## Intent

A page at `/exact-first/` for the paper "Exact First, Then Fast" and the win behind it: team
"recently rejected", 1st of 55 in Agenthon 2026 Track 3 (Simulation). It should feel like the
Naoya edit (https://www.youtube.com/watch?v=5oTPYx8se1U) while staying part of this site.

The idea: Naoya splits a second into 24 frames, plans every pose and must follow the plan or
freeze. The page is that second. Exact first, then fast.

## Decided by Göktürk

- The page is for this project, with Naoya looking like the supplied sheet
  (`docs/exact-first/naoya-sheet.webp`).
- It keeps the site's character: pixel art, low detail.
- He is in full color in the black and white half.

## Proposed, to confirm by approving this

- The 24-frame approach, and sprites 69 px tall.
- The address `/exact-first/`, and the home page changes below.

## Approaches considered

1. **24 frames (chosen in the samples).** Scroll steps through 24 hard cuts. The idea and the page
   are the same thing. Costs the most drawing.
2. **A normal page** with Naoya in the header and the race in a box. Quicker, but he is decoration.
3. **A sideways chase.** Too close to `/kkb/`.

## The page

| Frames | World | Naoya | Note |
|---|---|---|---|
| 1-3 | Black and white | Hands in sleeves | Title, the win, the three authors, links |
| 4-9 | Black and white | Steps into each dotted outline | The rules copied from ABIDES; "Swap two orders" |
| 10-12 | Black and white | Combat ready | Proof |
| 13 | One cut to blue | Starts running | "Then fast" |
| 14-20 | Blue | Runs with afterimages | How each event got cheaper |
| 21-24 | Blue | Punches, then hands in sleeves | 32 ms, the race, 3.35M events/s |

- **Frames:** position on the page decides the frame, so the same position always shows the same
  pose. Arrow keys, the tabs and the film strip also move between frames.
- **The freeze:** swapping two orders splits a toy price line, labeled as a toy, and shuts Naoya
  behind cracked glass for one second. Then the plan resumes.
- **The race:** replays measured times: about 1 minute against 32 ms. Starts only on a click.
- **Links:** the code (github.com/Mfaytinn/flash-abides), the official results, the portfolio.

## The look

- Exact: near-black, bone white, hatched cutouts, a new shape each frame. Fast: electric blue with
  speed lines. Hair yellow marks what matters in both.
- Pixelify Sans for headings. Digits in running text use Atkinson, because "55" reads as "SS".
- Sprites get a light outline so the dark hakama shows on dark ground.
- Sprites start from `docs/exact-first/sprites.json` and are cleaned by hand. Still to draw: four
  running poses, the dash, and a fixed back view.

## Numbers and where they come from

All from `flash-abides/experiments/poster/workshop-poster/poster.html`, unless noted.

- 1st of 55; 3.35M events/s on the official clock, runner-up 3.25M (agenthon.net/2026/results/)
- 100/100 fresh seeds identical; 0 mismatches in 6,900 random scenarios
- All 9 planted bugs caught by random scenarios; 2 slipped past all 71 public units
- Largest public unit, 1.17M rows, one PC, no Docker: 1.0 min against 32 ms, 1,900x.
  Always say it is this one measurement, separate from the official score.
- One frame at 24 fps is 41.7 ms (arithmetic)

## Limits

- No strobing: the turn to blue is a single cut. With reduced motion on, nothing moves on its own.
- The notes are plain HTML and read in order without JavaScript.
- On a phone the film strip becomes 24 plain ticks.
- No footage, music or stills from the video or the anime.
- Plain HTML, CSS and JavaScript, like `portfolio/kkb/`. No new libraries. Redraw only when the
  frame changes, apart from the speed lines, which run at 12 a second and stop off screen.

## Changes elsewhere

- Add the page to `vite.config.ts`, the sitemap and the `llms.txt` text in `src/prerender.tsx`.
- Home page: add the Track 3 win to the highlights and awards, link the page from Papers, name the
  co-authors, and put the workshop in the past tense (12 December). Say "presented" only if
  Göktürk confirms the team presented the poster there.

## Not doing

Sound, a playable game, a WebAssembly build of the engine, or a page for the other poster.

## Done when

It builds and lints; every frame, the freeze and the race are checked at 1440x900, 4K and phone
width; it has been run in Zen; and Göktürk likes how Naoya looks.

## Left to the builder

File layout inside `portfolio/exact-first/`, exact wording, and the shape of each cutout.
The table of which pose goes in which frame is short, and Göktürk may want to write it.
