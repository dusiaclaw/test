<img src="icons/icon-192.png" width="96" align="right" alt="">

# Pierogi & Plotki

A collectible card game about dumplings and gossip in Cicha Wieś, a quiet Polish village where everyone is politely at war. *Plotki* means gossip.

![Home page](screenshots/home.png)
![A game in progress](screenshots/game.png)

 All characters are original.

Open `index.html` in a browser. There is nothing to install or build.

## The game

- Two sides compete over three places. After six turns, whoever leads in two of them wins.
- Eggs pay for cards: one on turn 1, two on turn 2, and so on. Both sides reveal together.
- **Five groups:** Kitchen, Fence, Road, Choir and Office. Two different groups of yours in one place cause a village event, such as a Name-Day Party or an Anonymous Letter. Each side gets at most two per place. Family Business and Village Wedding come on top. 12 to discover.
- **Pickle the dog** follows food. After each turn he goes to the side with the most Kitchen cards in one place and adds 3 there.
- **The wager.** Either side can double what the game is worth. The other accepts or backs down.

## Collecting

- 50 cards in 4 rarities, starting with 15. 10 neighbours to beat, each guarding a card.
- A Saturday market with moving prices and gossip that is mostly right, three kinds of basket, and selling spares.
- Spare copies become finishes: Two-tone, Gilt, Rainbow.
- 10 curios, 9 card backs, and errands that pay grosze, the only currency. No real money anywhere.

## Pictures

The pictures in `art/` were made with Gemini from the 13 sheets. Settings can switch back to the drawings made in code. To redo pictures, see [images-to-generate.md](images-to-generate.md). The quickest way without a Google key is 13 sheets from the Gemini website, cut up by `crop_sheets.py`. With a key:

    export GEMINI_API_KEY=your-key
    pip install pillow                           # optional, makes files much smaller
    python3 generate_images.py --only card/s4    # one picture, to check the style
    python3 generate_images.py                   # the other 94

## Files

| File | What it does |
| --- | --- |
| `js/data.js` | All cards, places, neighbours and texts. Each text is an [English, Polish] pair; Polish is written but switched off in `js/store.js` |
| `js/engine.js`, `js/ai.js` | Rules and opponent, without any interface |
| `js/store.js` | Save, settings, market, rewards |
| `js/match.js`, `js/screens.js`, `js/cards.js` | Interface |
| `js/art.js`, `js/fx.js`, `js/audio.js` | Drawings, effects, sound |
| `icons/icon.py` | Draws the icon |
| `make_image_list.cjs` | Rebuilds the picture list after changing cards |

## Tests

    node --test tests/rules.test.cjs     # rules, plus random full games
    node tests/smoke.cjs                 # plays the page in Chromium (needs Playwright)
    node tests/balance.cjs 1200          # win rate per card and neighbour
    node tests/economy.cjs               # games needed to finish the collection

The rules began as a copy of [Tempo Brutto](../tempo-brutto), which stays separate.
Fonts: Grandstander and Familjen Grotesk, both under the SIL Open Font License (see `fonts/`).
