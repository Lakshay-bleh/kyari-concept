# Put the pot where it will live.

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Kyari. Design proposal only: no checkout, no login, no tracking. Official shop: https://kyari.co/

A small blue room with one sunny window. Drag the pot to the sill, beside the window, the middle of the room or the dim shelf. The light on it changes, and a plant that suits that spot grows in it, with its light and water needs and a link to its page. Say whether you remember to water and the choice narrows.

Plant names, light and water lines are whole sentences from the care guides in the shop's product pages on 27 December 2026 (`src/data.js`). Which spot each plant goes in is my reading of those lines. The plants, pot and room are my own drawings.

Three.js with my own geometry, shaders and sounds. No photos: every picture in `src/pics` is my own render of this 3D scene, made by `tools/pics.py`. Type: Arima and Mukta (SIL Open Font License 1.1).

- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/play.py` uses the whole page with a mouse, finger and keyboard; `tools/check.py` checks load size, frame times and the plain version; `tools/shopcheck.py` compares the plant details with text saved from the shop's pages.
- Add `?still` for the plain version shown for reduced motion or no graphics card, `?3d` to force the 3D.

Contact: jlakshay05@gmail.com
