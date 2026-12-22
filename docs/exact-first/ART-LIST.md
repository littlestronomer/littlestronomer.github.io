# Art for the journey of one order

The page at `/exact-first/` runs from start to finish without any new art. The buildings and objects below are still my stand-ins (in `portfolio/exact-first/drawings.js` and `gates.js`), and yours would replace them one by one.

The rules are the same as for your earlier sheets: one plain background colour, nothing touching or overlapping, any image size (I cut and shrink it).
The times are the film times I use in the source; each art piece also names its scene.
Give one of your sheets as the style reference each time; the traders fit best, because each drawn pixel is one pixel on the page. "Flat" matters most: the camera adds the perspective, so a drawing that already has perspective will look wrong.

## Done: the people
All the people on the page now come from your sheets. `camera-src/cut_art.py` cuts them into `camera-src/art.json`, and `portfolio/scripts/make_exact_first_assets.py` puts them into the page.

| Sheet | Where it appears |
|---|---|
| `maki-sheet.webp` | the trade, 28 to 36 s |
| `naoya-pocket.webp` | the run from behind and from the front, the trade, the greeting at the start, the raised letter at the end |
| `naoya-run.webp` | the run from the side |
| `abides-front.webp`, `abides-side-back.webp` | ABIDES in the fight before the glass break (`cut_abides.py`) |
| `traders-sheet.webp` | the street, the two gold traders, the gates, the busy trader, the crowd at the end |

I redrew the faces of Naoya and Maki by hand from your sheets, one for each view, because shrinking blurred the eyes. To change one, edit `FRONT`, `SIDE` or `SHE` in `cut_art.py`.

## Optional: ABIDES runs
`camera-src/cut_abides.py` cuts the opponent of the fight out of `abides-front.webp` and `abides-side-back.webp` and turns his purple into ABIDES orange: purple is hard to see on the blue ground and already means "wrong answer" on the page. His run in the opening and at "Then fast" is made by the same script: the body of the side view, arms that swing, and legs drawn in code. A drawn run would replace it.

Give the generator `abides-side-back.webp` first and `naoya-run.webp` second. Keep him purple, and the background green: magenta is too close to his vest to cut out cleanly.
> Pixel art character sheet, 4 equal boxes in a row, one full-body pose in each. The same character as in the first picture, with the same size, colors, big head and line style: dark brown spiky hair in two tufts, black line across his nose, purple scarf and vest, wide white sleeves, white balloon trousers, brown boots. A run cycle like in the second picture, exact side view facing right in all four boxes, the same size and the head at the same height in every box. A heavy, tired jog: small steps, body upright, shoulders hanging, arms bent and low, mouth slightly open, out of breath. 1. right foot in front on the ground, left foot behind. 2. feet passing under the body. 3. left foot in front on the ground, right foot behind. 4. feet passing under the body again. Low detail, large clean pixels, thick black outline. Plain bright green background (#00FF00), nothing touching a box edge, no shadow, no text.

## Next: fixing his hair
He does this in front of the camera while ABIDES is still busy with its first punch (`fight.js`). The five poses there now are drawn by `camera-src/hair.py` on the first figure of your punch sheet. Use that sheet, `naoya-punch.webp`, as the style reference.
> Pixel art character sheet, the same character, size and front view as in the reference, 5 separate full-body poses in a row, feet on the same line, equal boxes. Eyes closed and a calm, bored smile in all five. His left arm hangs down. His right hand: 1. raised in front of his face, 2. fingers in the hair over his forehead, 3. pushing the hair up and back, the hair standing up between the fingers and the forehead showing, 4. at the back of his head with the hair swept back, 5. letting go, the hair falling back into place. No letter, thick black outline, low detail, large clean pixels. Plain single-colour background, nothing touching, no shadow, no text.

## Then: the three that show the most of the project

### 1. The market street (the opening, up to 9 s)
> Pixel art game asset sheet, 4 different narrow city building fronts at night, perfectly flat and straight on, no perspective, all the same width and about 1.5 times as tall as wide. Lit windows in warm yellow and orange, a shop with a striped awning at street level, small balconies, signs without readable text. Deep purple and navy walls. Low detail, large clean pixels, no people. Plain single-colour background, a gap between buildings.

### 2. The ABIDES machine (9 to 21 s)
The order flies through the opening, so it must be cut out cleanly.
> Pixel art game asset, one huge old machine built like a city gate, perfectly flat and straight on, no perspective, wider than tall. A tall rectangular opening in the middle at ground level, filled with the plain background colour. Dark iron, gears, pipes and small orange lamps, a wide empty sign plate across the top. Heavy, slow, worn. Orange and dark brown only. Low detail, large clean pixels, no text. Plain single-colour background.

### 3. The rule gate (53 to 82 s)
One gate is enough. I write the seven names and draw the seven small pictures on it.
> Pixel art game asset, one red wooden Japanese torii gate, perfectly flat and straight on, no perspective, slightly wider than tall. A thick curved top beam with a long empty dark plate for a name, a second beam below it, one blank cream wooden board hanging in the middle, two unlit paper lanterns. The space between the posts is filled with the plain background colour. Low detail, large clean pixels, thick black outline, no text. Plain single-colour background.

## Last: these finish the rest

### 4. The exchange hall (21 to 37 s)
> Pixel art game asset sheet, all pieces perfectly flat and straight on, no perspective: one section of a grand marble stock exchange wall with a tall dark arched window and an empty ticker strip along the top, which must repeat left to right; one tall round marble column with a base and a capital. Cream marble with cool purple shadows. Low detail, large clean pixels, no text. Plain single-colour background.

### 5. Small things
> Pixel art game asset sheet, thick black outline, low detail, large clean pixels, perfectly flat and straight on: one golden envelope with a red wax seal, one cream envelope with a red wax seal, one glass jar with a red beetle inside on a wooden base, one stone garden lantern with a lit window, two different simple pine trees, one old street lamp, lit. Plain single-colour background, equal spacing, no shadow, no text.

## No art needed
The holograms (glass stills, clones, the traders that turn into programs, the 100 and the 2,000 runs) are made from Naoya's and the traders' own drawings, recoloured by the page. When you replace those drawings, the holograms change with them.

The small scenes behind the gates (dice, letters taking turns, the busy trader, rounding, the filling bar) reuse the letters and traders above.

The prices, the yes and no cards, the run counter, the order book, the wheel, the packed key, the results, the clocks, the arrows and the podium are drawn by the page itself, because their shapes carry real numbers.
