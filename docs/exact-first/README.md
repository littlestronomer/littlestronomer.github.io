# Flash-ABIDES page: how it was made

The page itself is in `portfolio/exact-first/` and lives at `/exact-first/`. This folder holds the mockups it grew out of and the drawings it is made from. Change the page there, not here.

## The page
| File | What is in it |
|---|---|
| `index.html` | the captions, as ordinary headings and paragraphs, each with the film times it is shown between, and the section for engineers below the film |
| `exact-first.css` | the bar, the captions, and a plain reading version for when JavaScript is off |
| `main.js` | scrolling, Play, the chapters, links to a caption such as `/exact-first/#a-timing-wheel` |
| `clock.js` | film time against real time: the film slows down where a caption is long. Also the clock of everything that moves without scrolling, see below |
| `sound.js` | plays the sound together with Play, see below |
| `short.js` | the one-minute version: which parts of the film it stops at, how long, and how it races between them. `/exact-first/#in-one-minute` starts it. Its captions are at the end of the film's part of `index.html` |
| `road.js` | the camera: where it looks, how high it is and how fast it travels, how fast he gets past the words, how much the road bends, and where each place is on the road |
| `engine.js` | the small 3D camera and the fog, ground and sky |
| `journey.js` | draws any moment, by calling the scenes below in the order you pass them |
| `opening.js` | the first ten seconds, before the title: ABIDES at full speed, the messenger who overtakes him all the same, and the painted words. The street is dimmed meanwhile, because lit windows rushing past would flash |
| `scenes.js`, `gates.js`, `speed.js`, `glass-break.js` | the scenes after it |
| `fight.js` | right before the glass break: ABIDES throws one punch while ours is done and fixes his hair. Film time almost stops for it (`FIGHT` in `road.js`), so the scenes around it keep their times |
| `boards.js`, `signs.js`, `drawings.js`, `scenery.js`, `messenger.js` | what the scenes are made of |
| `sprites.json`, `AbidesPixel.woff2` | the people and the font, made by `portfolio/scripts/make_exact_first_assets.py` |

Scrolling chooses the moment, and whatever tells the story follows it. What only fills a scene moves by itself, also while you stand still: the traders and letters in the street, the bobbing messages and blinking lights of the queue, the little scenes at the gates, the arrows, and the cheering crowd and confetti at the end. To let something else live, use `alive()` from `clock.js` in place of `t`: seconds that only go up. The page draws again by itself as long as something on screen has asked for them, so ask only for what can be seen. The Pause button stops these too, and with reduced motion they never move.

To change a caption, edit `index.html`. The timing follows by itself, except in the one-minute version: there a caption needs about a second for every 17 letters, so check `PARTS` in `short.js`. The words of the opening are painted in the picture, so they are in `opening.js` too, in white and gold; the copies in `index.html` are for screen readers and the version without JavaScript.

`public/og-exact-first.png`, the picture shown when the link is shared, is the film at -23 s with two lines of text under it.

## The running

He has to look like he is running, and the captions need time. So `road.js` has two tables: `SPEED` says how fast he runs, and `PASSING` how fast he gets past what has to be looked at. The words, the price curves, the order book, the two programs of the contest and the answers of the question follow `PASSING`: they run along, and stand at `passAt(ts) + ahead`. Everything else stands on the road, at `roadAt(ts)`. Changing `SPEED` moves neither the captions nor the sound.

- A landmark, such as the machine or a gate, is drawn nearer than it is until the last 300 (`landmark()`), or it would only show up a moment before he is there.
- What rushes past is blurred, by `blur()` in `clock.js`: walls and floors have four versions, 0, 1, 3 and 6, from sharp to smeared.
- The blur is not only for looks. Sharp windows, tiles and frames that pass many times a second flash, which can be a risk for people with photosensitive epilepsy. Without it up to 53% of the picture flashed more than three times in a second; now it is 24% at most, measured at 480x270, 640x270 and 195x422, for the whole film and the one-minute version. The limit is 25%. Measure again after any change to `SPEED`, to a floor or a wall, or to how close together things stand: at his speed, whatever repeats more often than every 160 units flashes too often.

## The sound
Play starts it and Pause stops it, and a speech bubble above Play says so beforehand. It comes from `portfolio/exact-first/sound/`: `film.mp3` for the whole film and `short.mp3` for the one-minute version (m4a, ogg and wav work too). To change it, replace the file; `sound.js` finds it by its name. Without `film.mp3` the bubble is gone as well, and a version without a file is silent. Scrolling by hand has no sound.

The music is an NES version of a song that belongs to others, so the files are not in the repository (`.gitignore`). Without them the site has no bubble and no sound. They go online when the owners have allowed this version in writing.

Its bars are put in the order of the film, so that a drop falls on the bursting glass and the last hit on the end. These are the moments a sound can go with; in the code they are marked with `SOUND:`.

| Moment | Marked in | Film time | Seconds in the film | Seconds in the one-minute version |
|---|---|---|---|---|
| ABIDES jogs, "You need to move faster than that, amigo" | `opening.js` | -36 | 0 | 0 |
| The messenger overtakes him | `opening.js` | -31.5 | 3.48 | 2.20 |
| "Speed", "is", "life" | `opening.js` | -31.16, -30.86, -30.56 | 3.77, 4.03, 4.29 | 2.39, 2.55, 2.71 |
| He brakes | `opening.js` | -29.2 | 5.45 | 3.45 |
| The title | `opening.js` | -26 | 9.37 | 5.93 |
| Nine light blows | `fight.js` | 136.883 to 136.924 | 246.24 to 248.16 | 38.70 to 40.29 |
| The same nine are felt | `fight.js` | 136.969 to 137.044 | 250.34 to 253.86 | 42.09 to 45.01 |
| ABIDES is thrown and freezes in the glass | `fight.js` | 137.054, 137.063 | 254.34, 254.76 | 45.41, 45.76 |
| Punch, cracks, the glass bursts | `glass-break.js` | 138.62, 138.88, 139.06 | 258.22, 258.48, 258.66 | 48.62, 48.84, 48.99 |
| The crowd cheers | `scenes.js` | 173.2 | 317.51 | 58.49 |
| The end | `road.js` (`END`) | 182.8 | 329.51 | 62.90 |

Film time stays the same, but the seconds move when a caption gets longer or shorter. `realTime()` in `clock.js` and `shortSeconds()` in `short.js` give the new ones. Only add music whose owners have allowed it in writing.

## New drawings
1. Put the sheet in this folder and cut it with `camera-src/cut_art.py` (the people), `camera-src/cut_abides.py` (ABIDES in the fight) or `film-src/cut_sheets.py` (the large figure of the glass break).
2. From `portfolio/`, run `uv run --no-project --with "fonttools[woff]" python scripts/make_exact_first_assets.py`.

What to draw next is in `ART-LIST.md`.

## The mockups
- `journey.html`: the approved one, with its source in `camera-src/`. The page draws the same pictures from the title on (film time -26), with seven differences. The messenger runs about seven times his height a second instead of strolling, and twelve in "Then fast", which made the road almost five times as long. The opening before it and the fight before the glass break are only on the page. In the first half second after the glass break the new scene already stands behind the smear, where the mockup still showed an older landscape. The road of "Then fast" (film time 93 to 136.4) is a running track on the page, four laps of it, so that the messenger comes up behind ABIDES before the fight; in the mockup it is straight. During the first sprint and in the smear after the glass break the page is darker, because bright windows and stripes rushing past flickered over most of the picture, which can be a risk for people with photosensitive epilepsy. What only fills a scene moves by itself on the page and not with the film. And the page shows "Write along the way" where the mockup had a scene about parked messages (film time 117.4 to 124.1).
- `film.html` (source in `film-src/`), `samples.html`, `storyboard.png`, `preview.gif`: earlier ideas.
- `film-preview.mp4` and `glass-break.mp4` are recordings of the earlier film, 28 MB together. They are not in the repository.

## Where the numbers come from
Most are on the workshop poster in the flash-abides repository. The queue numbers (97.3%, 53,845 parked messages, 220,344 wake-ups, 288 events) were measured with a counting copy of the engine on the public unit `t3-gb-mega-throughput`. The wrong answers (29%, 13.5%, 26 of the first 200) are counted from the seed files in `experiments/poster/results/study1/`.

The table for engineers and the race in "Write along the way" come from `switches.json`, made by `measure_switches.py`. It runs the submitted program with each of its eight switches off, on all 65 single public markets, and checks that the output keeps the same rows. It takes a few minutes on an idle PC. After a new measurement, change the numbers and the bar lengths (`--extra`, 1 = 102%) in `index.html`, and `RUN`, `WRITE_LAST` and `WRITE_ALONG` in `boards.js`, by hand.
