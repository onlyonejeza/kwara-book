# Ọ̀NÀ — a book for Kwara State (design preview)

A 30-page interactive page-flip preview of a coffee table book honouring Kwara State, 2019–2027. Designed and built by Jeza Studio.

- Live: https://onlyonejeza.github.io/kwara-book/
- Open the cover with a click, the arrow keys, the corner of a page or a swipe. Spreads with a gold dot in the scrubber are interactive.
- Deep link to a spread with `#n` (for example `#4` opens pages 08–09).

## Interactive pages
| Pages | Interaction |
|---|---|
| 1, 3 | Die-cut diamond in the cover reveals page 3 |
| 9 | Eye scan: hold on the eye, the pupil dilates into her point of view, with narration |
| 14 | Loom: weave 16 threads, one per LGA |
| 17 | Hold to feel the pulse: ECG and counters |
| 19 | Listen: the testimony is read aloud with word highlighting |
| 21 | Before / after: drag from 2019 to 2027 |
| 23 | Touch the water: real ripple refraction |
| 24 | Torch: light the night market, then switch the lights on |
| 26 | Chalkboard: wipe it to reveal the photograph |
| 28 | Dial: turn the years 2019–2027 |
| 29 | Leave a word of thanks, then seal it |

## Placeholders
All figures (marked †), quotes and narration are placeholders. Photographs are from Wikimedia Commons (CC BY-SA / CC0), colour-graded for the preview; credits are listed in the page (Photo credits) and in `assets/img/credits.json`.

## Code
Static HTML, CSS and JS. `assets/js/book.js` is the page-flip engine and loader, `assets/js/interactions.js` the interactive pages. GSAP is vendored for the loader.
