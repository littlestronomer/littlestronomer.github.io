# Flash-ABIDES page: how it was made

The page itself is in `portfolio/exact-first/` and lives at `/exact-first/`. This folder holds the mockups it grew out of and the drawings it is made from. Change the page there, not here.

## The page
| File | What is in it |
|---|---|
| `index.html` | the captions, as ordinary headings and paragraphs, each with the film times it is shown between, and the section for engineers below the film |
| `exact-first.css` | the bar, the captions, and a plain reading version for when JavaScript is off |
| `main.js` | scrolling, Play, the chapters, links to a caption such as `/exact-first/#a-timing-wheel` |
| `clock.js` | film time against real time: the film slows down where a caption is long |
| `short.js` | the one-minute version: which parts of the film it stops at, how long, and how it races between them. `/exact-first/#in-one-minute` starts it. Its captions are at the end of the film's part of `index.html` |
| `road.js` | the camera: where it looks, how high it is and how fast it travels, how much the road bends, and where each place is on the road |
| `engine.js` | the small 3D camera and the fog, ground and sky |
| `journey.js` | draws any moment, by calling the scenes below in the order you pass them |
| `opening.js` | the first ten seconds, before the title: the slow runner, the dash and the painted words |
| `scenes.js`, `gates.js`, `speed.js`, `glass-break.js` | the scenes after it |
| `fight.js` | right before the glass break: ABIDES throws one punch while ours is done and fixes his hair. Film time almost stops for it (`FIGHT` in `road.js`), so the scenes around it keep their times |
| `boards.js`, `signs.js`, `drawings.js`, `scenery.js`, `messenger.js` | what the scenes are made of |
| `sprites.json`, `AbidesPixel.woff2` | the people and the font, made by `portfolio/scripts/make_exact_first_assets.py` |

To change a caption, edit `index.html`. The timing follows by itself, except in the one-minute version: there a caption needs about a second for every 17 letters, so check `PARTS` in `short.js`. The words of the opening are painted in the picture, so they are in `opening.js` too, in white and gold; the copies in `index.html` are for screen readers and the version without JavaScript.

`public/og-exact-first.png`, the picture shown when the link is shared, is the film at -23 s with two lines of text under it.

## New drawings
1. Put the sheet in this folder and cut it with `camera-src/cut_art.py` (the people), `camera-src/cut_abides.py` (ABIDES in the fight) or `film-src/cut_sheets.py` (the large figure of the glass break).
2. From `portfolio/`, run `uv run --no-project --with "fonttools[woff]" python scripts/make_exact_first_assets.py`.

What to draw next is in `ART-LIST.md`.

## The mockups
- `journey.html`: the approved one, with its source in `camera-src/`. The page draws the same pictures from the title on (film time -26), with five differences. The opening before it and the fight before the glass break are only on the page. In the first half second after the glass break the new scene already stands behind the smear, where the mockup still showed an older landscape. The road of "Then fast" (film time 93 to 136.4) is one lap of a running track on the page, so that the messenger comes up behind ABIDES before the fight; in the mockup it is straight. During the first sprint and in the smear after the glass break the page is darker, because bright windows and stripes rushing past flickered over most of the picture, which can be a risk for people with photosensitive epilepsy. And the page shows "Write along the way" where the mockup had a scene about parked messages (film time 117.4 to 124.1).
- `film.html` (source in `film-src/`), `samples.html`, `storyboard.png`, `preview.gif`: earlier ideas.
- `film-preview.mp4` and `glass-break.mp4` are recordings of the earlier film, 28 MB together. They are not in the repository.

## Where the numbers come from
Most are on the workshop poster in the flash-abides repository. The queue numbers (97.3%, 53,845 parked messages, 220,344 wake-ups, 288 events) were measured with a counting copy of the engine on the public unit `t3-gb-mega-throughput`. The wrong answers (29%, 13.5%, 26 of the first 200) are counted from the seed files in `experiments/poster/results/study1/`.

The table for engineers and the race in "Write along the way" come from `switches.json`, made by `measure_switches.py`. It runs the submitted program with each of its eight switches off, on all 65 single public markets, and checks that the output keeps the same rows. It takes a few minutes on an idle PC. After a new measurement, change the numbers and the bar lengths (`--extra`, 1 = 102%) in `index.html`, and `RUN`, `WRITE_LAST` and `WRITE_ALONG` in `boards.js`, by hand.
