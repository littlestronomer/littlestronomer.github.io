# KKB project page

Notes on the project page about the KKB Hackathon: Agentic Data Analytics, where Uçan Hamsiler
(Ahmet Selim Özel, Alihan Esen and me) took 1st place. The page is at `/kkb/` and its source is in
`portfolio/kkb/`. The site's build does not use this folder.

## The idea

One question from our demo travels through a harbour at night, and is answered at sunrise. Three
flying anchovies carry it, because the team is called Uçan Hamsiler. Each fish has one box and one
color through the whole story: mortgage rates, house prices and consumer prices.

- The question is asked in the second scene and answered in the tenth. Each scene in between is a
  problem on the way: too many numbers, names nobody knows, a model that is bad at math, boxes that
  do not match, inflation, and an answer that may be wrong.
- Scrolling moves the camera and the clock, and Play does the same at reading speed. The part for
  engineers is below the story, as an ordinary page.
- The harbour is the project. The ships are the central bank (EVDS) and the banking regulator (BDDK),
  the house with three floors is the lakehouse, the workshop holds the tools, and the lighthouse is
  the check before an answer goes out.

## Feedback that shaped it

- The first version of the page was a Factorio-style factory that slid sideways. It is in git history
  (commit a4d175d has its mockup). It explained every machine, but it told no story and did not look good.
- The first harbour mockup had fish that were far too large, and it still showed parts instead of a
  story. `harbour-mockup.html` is the second one, which was approved on 23 December 2026.

## How the page works

- `story.js` is the plan: when each thing happens (in stops of the camera), where it stands and where
  the fish fly. `journey.js` draws one moment from it. `main.js` turns scrolling into that moment.
- `harbour.js`, `lakehouse.js`, `workshop.js`, `check.js`, `answer.js`, `fish.js` and `sky.js` draw,
  with the few pens in `kit.js`. `view.js` holds what all of them need: size, camera, time.
- There are two canvases. The far one has the sky and the mountains, and the front one everything on
  the pier. The camera moves by whole pixels of the drawing, and `main.js` pushes the front canvas by
  the rest, so the picture glides although its pixels are large.
- One pixel of the drawing is always a whole number of screen pixels, and the picture is about 220 of
  them tall on every screen.
- Without JavaScript the texts are an ordinary page. With reduced motion only scrolling moves things.
- The moving picture on the home page comes from `portfolio/scripts/make_project_pictures.py`.

## Where the numbers come from

- The question, the chart, the series codes and the time of each step are from our final presentation
  and its demo video. The chart is traced from the video, so it is good to about one point.
- The hackathon repo is private, so the page does not link to it.
- Announcement: https://www.linkedin.com/posts/kkb-hackathon-agentic-data-analytics-tamamland%C4%B1-share-7517233459103404032-Q97m/
