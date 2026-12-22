# Handover: The Long Noon

For a coding assistant (such as GitHub Copilot in VS Code) or a developer picking this project up. Read this first, then `js/airlock.js`.

## What this is

A small point-and-click adventure that runs in a browser, on desktop and phone. An inspector arrives at Twilight Station on Mercury, where equipment keeps failing and nobody admits to seeing anything.

- **Done:** scene 1, the airlock hall, playable from start to cliffhanger.
- **Planned:** scene 2 (control room, with a suspect to question) and scene 3 (mine entrance, ending the demo).
- **Location:** everything is in `long-noon/`, on the branch `claude/gracious-shannon-4s8548`. The rest of the repository is a separate football game, Calcetto Bello. Do not change it.

## Rules to keep

1. **Original story only.** The setting was inspired by Isaac Asimov's *Lucky Starr and the Big Sun of Mercury*, which is in copyright. Do not use its characters, names, plot or text, and do not add the book to the repository.
2. **Original art only.** The look is in the spirit of Monkey Island 3: painted backgrounds, clean outlined cartoon characters, curly and crooked shapes. Do not copy its characters or artwork.
3. **No build step and no runtime dependencies.** Plain scripts, loaded in order by `index.html`. The game must keep working when `index.html` is opened directly as a file, so do not convert to ES modules or use `fetch`.
4. **Touch comes first.** Everything must work with taps alone. Hover is only an extra.
5. **Dry, gentle humour.** Short lines. The robot speaks in capitals. The inspector is curious and unimpressed.

## Run and test

Open `long-noon/index.html` in a browser. That is all the game needs.

The test needs Node.js and Playwright. The repository has no `package.json`, so from the repository root:

```bash
npm install --no-save playwright
npx playwright install chromium
node long-noon/tests/playthrough.js            # add a folder path to save screenshots there
```

There is no `.gitignore`, so do not commit the `node_modules` folder this creates.

The test plays the whole puzzle with real clicks, tries every action on every object, checks saving and restarting, and opens the dial by touch at phone size. Run it after every change. It clicks at fixed coordinates, so update it when you move objects.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Page, styles, script order |
| `js/art.js` | `Art`: draws the inspector, robot, dial and icons as jointed shapes |
| `js/engine.js` | `Game`: walking, dial, items, speech, choices, saving, main loop |
| `js/airlock.js` | `Airlock`: scene 1's text, puzzle, clickable areas and robot behaviour. Its last line starts the game |
| `img/airlock.webp` | Painted background, 1920 x 1080, without characters |
| `tools/paint-airlock.html` | Code that paints that background |
| `tools/bake.js` | Renders the painting to the `.webp` file: `node long-noon/tools/bake.js` |
| `tests/playthrough.js` | Automated playthrough |

## How it works

**Coordinates.** The game world is always 1280 x 720, scaled to fit the screen. A character's position is where their feet are. Characters are drawn with feet at (0, 0) and up as negative y.

**A scene** is an object with:

| Field | Meaning |
| --- | --- |
| `src` | Background image |
| `walk` | Walkable box: `x0`, `x1`, `y0`, `y1` |
| `start` | Where the inspector begins |
| `spots` | Clickable objects. The first match wins, so list front objects first |
| `items` | Name and `look()` for each item. The item's id must also be an icon in `ICONS` in `art.js` |
| `speakers` | Speech position and colour for each non-player character |
| `noUse(item, spot)` | Reply when an item does not work on an object |
| `enter()` | Runs when the scene begins or restarts. Must reset the scene's own state |
| `update(dt)` | Every frame: animate characters |
| `drawBack`, `drawActors`, `drawFront` | Drawing behind, at and in front of the characters. The inspector is drawn after `drawActors` |

**An object** in `spots` has `name`, `tag` (its label position for the ? button), `area` (a polygon), `stand` (where the inspector walks to), `faceX`, the three actions `eye()`, `hand()` and `mouth()`, and optionally `use: { itemId() {} }`.

```js
{ name: 'Barrel', tag: [1240, 620], area: rect(1185, 556, 95, 164), stand: [850, 688], faceX: 1230,
  async eye()   { await me('Coolant. Somebody cut the seal, then glued it back on.'); },
  async hand()  { G.pose('shrug'); await me('Stuck fast. Good glue, bad manners.'); },
  async mouth() { await me("I've had worse conversations with people."); } }
```

**Scripting.** Actions are async functions. The engine walks the inspector over, locks input, runs the action, then resets the pose and saves. Available on `Game`:

- `say(who, text)`, `ask(options)` (gives the chosen index), `wait(seconds)`, `showCard(title, text)`
- `walkTo(x, y)`, `face(1 or -1)`, `pose(name)`: `idle`, `point`, `reach`, `think`, `shrug`, `startle`
- `has(item)`, `give(item)`, `take(item)`, `flags` (saved story progress), `save()`
- `script(fn)`: wrap any sequence that does not start from an object action

**Saving** uses `localStorage` under the key `long-noon-save-1`. If the saved format changes, convert old saves or change the key.

**Restarting** abandons any running script: its pending promises never finish. Do not rely on code after an `await` for cleanup. Reset things in `enter()`.

## Scene 1 puzzle

1. The robot is supposedly off, but its eye opens whenever the inspector faces away.
2. The space suit's glove hides a brass key (**hand** on the suit).
3. A loose patch on the robot covers a keyhole. It is a clue, not a required step.
4. Using the key on the robot wakes it and starts the conversation.
5. Asking why it pretended to be off unlocks "What did you see?", which leads to the cliffhanger.

Flags: `intro`, `gotKey`, `patch`, `awake`, `why`, `who`, `saw`.

**Story so far:** eleven breakdowns in nine days. The Chief Engineer, Okafor, took the robot's key "for safety", and it turns up in the suit with Okafor's name on the collar. Someone walks to the sealed mine every night and knocks. Last night something knocked back. Who is responsible, and what is in the mine, is **not decided**.

## Known gaps

- **No way to change scene yet.** `Game.start()` can only be called once: it removes the loading message and starts the main loop. Saves do not record which scene the player is in. Fix this before building scene 2.
- No sound or music.
- The walkable area is one box, with no obstacles.
- The engine draws the inspector in front of every other character, whatever their positions.
- Only tested in headless Chromium. Never tried on a real phone, or in Safari or Firefox.
- Canvas text cannot be read by screen readers.

## Suggested next steps

1. Add scene changes: a `Game.goTo(scene, entry)` function that loads the background, fades, and saves the scene's name. Extend the test to cover it, including reloading in the second scene.
2. Paint and build the control room. Copy `tools/paint-airlock.html` as a starting point. Note that `tools/bake.js` has the airlock's file names written in, so make them arguments.
3. Draw Okafor in `art.js`, in the same outlined style, and write the questioning.
4. Build the mine entrance and the demo's ending.
5. Add sound, started from a tap (browsers require that), with a mute button.

Still to be decided by the project owner: walking speed (`235` in `update()` in `engine.js`), whether the humour suits, and whether sound or the next scene comes first.

## First prompt to try

> Read `long-noon/HANDOVER.md`, `long-noon/js/engine.js` and `long-noon/js/airlock.js`. Then add scene changes to the engine as described in step 1 of "Suggested next steps". Keep to the rules in the handover, only change files in `long-noon/`, and run the playthrough test when you finish.
