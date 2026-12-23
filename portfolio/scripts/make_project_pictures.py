"""Records the moving pictures of the two winning projects on the home page.

Each comes straight from the project's own page: three seconds of the Flash-ABIDES film, and the
start of the KKB story, where a fish takes the question. Every picture also gets a still, for
visitors who asked for less motion. Record them again after a change to those scenes.

Usage, from portfolio/, with the dev server running (npm run dev):
  uv run --no-project --with playwright --with pillow python scripts/make_project_pictures.py [address]
"""

import base64
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ADDRESS = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173").rstrip("/")
OUT = Path(__file__).resolve().parent.parent / "public" / "images" / "projects"
SIZE = (300, 114)

# Both pages draw any moment on demand, so nothing here depends on how fast this computer is.
# Each frame is drawn twice, because the film sharpens some of its drawings on second use.
FILM = """async ([width, height, from, count, fps]) => {
  const loaded = performance.getEntriesByType('resource').map((entry) => entry.name)
  const load = (file) => import(loaded.findLast((name) => name.includes('/exact-first/' + file)))
  const [journey, clock] = [await load('journey.js'), await load('clock.js')]
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const pen = canvas.getContext('2d')
  const start = clock.realTime(from)
  return Array.from({ length: count }, (_, i) => {
    const moment = clock.filmTime(start + i / fps)
    journey.render(pen, width, height, moment)
    journey.render(pen, width, height, moment)
    return canvas.toDataURL()
  })
}"""

# One question sets out: a fish comes down for the note, and the camera goes along.
HARBOUR = """async ([width, height, from, to, count, fps]) => {
  const loaded = performance.getEntriesByType('resource').map((entry) => entry.name)
  const { render } = await import(loaded.findLast((name) => name.includes('/kkb/journey.js')))
  const pen = () => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')
  const [far, front, both] = [pen(), pen(), pen()]
  return Array.from({ length: count }, (_, i) => {
    render(far, front, width, height, from + ((to - from) * i) / (count - 1), 3 + i / fps)
    both.drawImage(far.canvas, 0, 0)
    both.drawImage(front.canvas, 0, 0)
    return both.canvas.toDataURL()
  })
}"""


def picture(url):
    return Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGB")


def save(name, frames, fps, still, **quality):
    OUT.mkdir(parents=True, exist_ok=True)
    assert all(frame.size == SIZE for frame in frames), name
    frames[still].save(OUT / f"{name}.png", optimize=True)
    moving = OUT / f"{name}.webp"
    duration = round(1000 / fps)
    frames[0].save(moving, save_all=True, append_images=frames[1:], duration=duration, loop=0, method=6, **quality)
    print(f"{name}: {len(frames)} frames, {moving.stat().st_size // 1024} KB")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")

        # ABIDES runs beside the messenger and is left behind. The crop leaves the signs over
        # their heads out.
        page = browser.new_page()
        page.add_init_script("window.requestAnimationFrame = () => 0")
        page.goto(f"{ADDRESS}/exact-first/")
        frames = [picture(url) for url in page.evaluate(FILM, [360, 178, 93.15, 36, 12])]
        left, top = 25, 57
        frames = [frame.crop((left, top, left + SIZE[0], top + SIZE[1])) for frame in frames]
        save("flash-abides", frames, 12, 22, quality=60)

        page = browser.new_page()
        page.add_init_script("window.requestAnimationFrame = () => 0")
        page.goto(f"{ADDRESS}/kkb/")
        frames = [picture(url) for url in page.evaluate(HARBOUR, [360, 225, 0.93, 1.36, 44, 12])]
        left, top = 60, 62
        frames = [frame.crop((left, top, left + SIZE[0], top + SIZE[1])) for frame in frames]
        save("kkb", frames, 12, 14, quality=60)
        browser.close()


if __name__ == "__main__":
    main()
