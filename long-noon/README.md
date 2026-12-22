# The Long Noon

A point-and-click space mystery on Mercury, with painted backgrounds and cut-out cartoon characters. This is a demo of the first scene. The story and characters are original.

## Play

Open `index.html` in a browser. It works with a mouse or by touch, and needs no installation or build step.

- Tap the floor to walk.
- Tap an object to open the dial: **eye** to look, **hand** to use, **mouth** to talk.
- Tap an item, then an object, to use it there. Tap the item twice to look at it.
- Tap to skip a line of speech. **?** shows everything you can tap. The round arrow starts again.

Progress is saved in the browser.

## Files

| Path | What it holds |
| --- | --- |
| `js/airlock.js` | Story, puzzle and dialogue for the scene |
| `js/engine.js` | Walking, dial, items, speech, choices, saving |
| `js/art.js` | The inspector, the robot and the icons |
| `tools/paint-airlock.html` | The code that paints the background |
| `tools/bake.js` | Saves that painting as `img/airlock.webp` |
| `tests/playthrough.js` | Plays the scene in a real browser (needs Playwright) |
| `HANDOVER.md` | Guide for developers and coding assistants |

The Boogaloo font is used under the SIL Open Font License (`fonts/OFL.txt`).
