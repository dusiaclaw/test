# Tempo Brutto

A collectible card game about weather kept in matchboxes. "Tempo brutto" is Italian for bad weather.

Open `index.html` in a browser. There is nothing to install or build.

## The game

- Two sides fight over three places. After six turns, whoever leads in two of them wins.
- Matches pay for cards: one on turn 1, two on turn 2, and so on. Both sides reveal together.
- **Phenomena.** Two different weathers of yours in one place react: Sun and Rain make a Rainbow, Wind and Storm a Cyclone. Each side gets at most two reactions per place, so order matters. Long Spell and Perfect Storm come on top. 12 to discover.
- **Stakes.** Either side can double what the match is worth. The other accepts or folds.

## Collecting

- 50 cards in 5 weathers and 4 rarities, starting with 15.
- 10 keepers to beat, each guarding a card you can't get any other way until you win it.
- A market with moving prices, a forecast that is mostly right, single cards, three kinds of bundle, and selling spares.
- Spare copies fuse into finishes: Two-tone, Gilt, Aurora.
- 10 curios (carry one for a small advantage), 9 matchbox covers, and errands that pay embers, the only currency. No real money anywhere.

## Settings

Where there were two good ways to do something, both are in: Matchbox print or Night glass, drawings or generated pictures, sealed or open opponent, 6 or 4 turns, moving or steady prices, stakes on or off, fan or row hand, three animation levels, sound, background weather, hints.

## Pictures

Every picture is currently a drawing made in code. To replace them, see [images-to-generate.md](images-to-generate.md). In short:

    export GEMINI_API_KEY=your-key
    pip install pillow                           # optional, makes files much smaller
    python3 generate_images.py --only card/s4    # one picture, to check the style
    python3 generate_images.py                   # the other 92

## Files

| File | What it does |
| --- | --- |
| `js/data.js` | All cards, places, keepers and texts |
| `js/engine.js` | Rules, without any interface |
| `js/ai.js` | The opponent |
| `js/store.js` | Save, settings, market, rewards |
| `js/match.js`, `js/screens.js`, `js/cards.js` | Interface |
| `js/art.js`, `js/fx.js`, `js/audio.js` | Drawings, effects, sound |
| `make_image_list.cjs` | Rebuilds the picture list after changing cards |

## Tests

    node --test tests/rules.test.cjs     # rules, plus 400 random matches
    node tests/smoke.cjs                 # plays the page in Chromium (needs Playwright)
    node tests/balance.cjs 1200          # win rate per card and keeper
    node tests/tune-keepers.cjs volta    # searches for a harder deck for a keeper
    node tests/economy.cjs               # matches needed to finish the collection

Fonts: Dela Gothic One and Familjen Grotesk, both under the SIL Open Font License (see `fonts/`).
