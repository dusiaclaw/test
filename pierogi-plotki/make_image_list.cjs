// Builds images-to-generate.json and images-to-generate.md from the game data,
// so prompts always match the cards. Run: node make_image_list.cjs
const fs = require('fs'), TB = require('./js/data.js'), { CARDS, ALL, EL, PLACES, KEEPERS, CURIOS, COVERS, RARITY } = TB;
const STYLE = 'Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.';
const INK = {
  kitchen: 'Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.',
  fence: 'Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.',
  road: 'Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.',
  choir: 'Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.',
  office: 'Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.',
  mixed: 'Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.',
};
const card = {
  s1: 'a big red pot of steaming beetroot soup with a folk flower on its side', s2: 'a glass jar of bubbling sourdough starter overflowing at the top, with a small contented smile', s3: 'a hand placing one more dumpling on an already full plate', s4: 'a wide bowl of golden chicken broth with noodles, carrot and parsley, a sun rising behind it',
  s5: 'an open handwritten recipe book locked with a tiny golden padlock', s6: 'a sly cook copying a recipe while peeking over an older woman\'s shoulder', s7: 'a grumpy white horseradish root with green leaves, surrounded by falling tears', s8: 'a crowd of cheerful villagers squeezing through a doorway at once', s9: 'a table with an embroidered white tablecloth, a pot and jars, treated like a treasure', s10: 'an enormous mountain of pierogi with a tiny flag on the summit and red rays behind it',
  r1: 'two women in headscarves whispering across a picket fence', r2: 'a man with a black moustache leaning over a fence with one finger raised, giving advice', r3: 'a very tall flowering hedge with two eyes peeking out of it', r4: 'a garden gnome with a tall pointed blue hat and a knowing look', r5: 'five small houses each with an empty speech bubble above the roof, all talking at once', r6: 'a stern sun with a flat face rising over a fence, everything lit up', r7: 'a woman in a headscarf mid-story with three ever larger empty speech bubbles', r8: 'a black cat sitting on a white fence at dusk, looking superior', r9: 'a window with drawn lace curtains, one corner lifted by a finger', r10: 'an enormous ornate old book with brass corners and a folk flower on its cover',
  w1: 'a small red car with a white goose looking out of the window', w2: 'a man in a hat speeding downhill on a red bicycle towards a pond, feet off the pedals', w3: 'a white hen sprinting down a road with great determination', w4: 'a yellow detour arrow sign between two traffic cones on a country road', w5: 'a narrow path through a poppy field with a bull watching from the side', w6: 'a wooden signpost with three crooked arrows pointing in different directions', w7: 'an old country bus full of passengers on a dusty road', w8: 'a small red tractor puffing smoke, driven by a proud grandfather', w9: 'a huge harvest wreath of wheat, flowers and ribbons on a decorated trailer', w10: 'a majestic white stork landing on its nest above the village rooftops with a sunrise behind',
  f1: 'an old lady with a white bun holding a finger to her lips, very strict', f2: 'a curly-haired singer with closed eyes holding a terrible note, bent musical notes flying off', f3: 'a window pane cracking from one very high musical note', f4: 'one enormous disapproving eye with a raised eyebrow', f5: 'a village brass band with a huge tuba and a drum', f6: 'a carved wooden church pew with one embroidered cushion, clearly reserved', f7: 'a great bronze bell mid-swing with sound waves', f8: 'an endless scroll of sheet music unrolling across the floor of a choir loft', f9: 'a bald tenor with a white moustache asleep on his chair in the middle of a concert', f10: 'a single candle in deep darkness with a ring of tiny lights and white flowers, silent and solemn',
  t1: 'a giant red rubber stamp landing on a form', t2: 'an office shredder eating a document, paper ribbons pouring out', t3: 'a form with an empty dashed rectangle where something should have been attached, and a paper clip', t4: 'an organisation chart of little boxes, one of them crossed out', t5: 'an old biscuit tin full of coins', t6: 'four bored officials sitting behind one long blue table', t7: 'a dignified white goat with curved horns and a leaf in its mouth, sitting on an office chair', t8: 'an inspector in a dark hat looking through a large magnifying glass', t9: 'small houses swapping their number plates with arrows between them, plates left blank', t10: 'an official parchment with a grand rosette and ribbon, golden rays behind it, held up by two storks',
  rumour: 'a smiling empty speech bubble with little legs, running',
};
const place = {
  stop: 'a village bus stop shelter beside an empty road', garden: 'allotment gardens with cabbages, flowers and a tiny shed', radio: 'a pole with old street loudspeakers sending out sound waves over the village', cross: 'a crossroads seen from above between four flowering fields', hall: 'a village fire station decorated for a disco with coloured light beams and a mirror ball', tower: 'an old brick water tower above the fields',
  post: 'a small yellow village post office with a red roof', chapel: 'a tiny white roadside chapel with flowers between two trees', culture: 'a culture centre with columns and a red theatre curtain in the doorway', pitch: 'a sloping village football pitch with a goal, a ball and a sheep', shop: 'a tiny village shop with a striped awning', market: 'a Saturday market with three striped stalls full of vegetables',
};
const keeper = {
  jadzia: 'a round, rosy-cheeked aunt in a red headscarf and white apron holding a ladle', zenon: 'a nosy man in a green cap with a big black moustache peering over a white fence', krysia: 'a cheerful bus driver with curly red hair, a red moustache and a yellow cap', walenty: 'a bald, dreamy organist with closed eyes, black tailcoat and white bow tie', bozena: 'a clerk with ginger bun and round glasses behind an office window, unimpressed',
  gawron: 'two nearly identical elderly sisters in black headscarves, one silent, one talking, a crow above them', eulalia: 'a severe retired schoolteacher with a white bun, a black dress, a flower brooch and a pointer', dusza: 'a night inspector in a blue hat and coat with a clipboard under a crescent moon', warsaw: 'a city man with big curly black hair, sunglasses and an orange coat, looking for a phone signal in a meadow', onufry: 'a proud village head with a white moustache, black hat and red sash holding a large stamp, sun rays behind him', rival: 'a mysterious stranger in a red cap and green coat, plain background',
};
const curio = {
  whistle: 'a painted clay whistle shaped like a rooster', glass: 'a pair of thick round reading glasses', shoe: 'a red-painted lucky horseshoe', phone: 'an old black dial telephone with a red receiver', bell: 'a shiny bicycle bell painted with a flower', fork: 'a steel tuning fork ringing', hen: 'a white hen on a nest beside one egg', pig: 'a pink piggy bank painted with folk flowers, one coin above it', lantern: 'a glowing porch lantern', map: 'a folded hand-drawn map with a red dotted route',
};
const cover = {
  plain: 'a proud red folk rooster among leaves', stripe: 'vertical stripes of a traditional striped folk skirt with a band of flowers near the bottom', dots: 'scattered large red poppies', checks: 'a blue and white checked kitchen oilcloth with one big flower in the middle', gossip: 'six small house windows, one lit with a watching silhouette', notes: 'flowing lines of sheet music with colourful notes', fences: 'three rows of picket fence with flowers between', stamps: 'overlapping round postmark rings with check marks, no text', sun: 'a smiling folk sun with flowers in the corners',
};
const list = [], add = (kind, id, name, aspect, prompt) => list.push({ id: `${kind}/${id}`, file: `${kind}-${id}`, name, aspect, prompt: `${prompt}\n${STYLE}` });
const must = (o, k) => { if (!o[k]) throw new Error('No prompt for ' + k); return o[k]; };
add('card', 's4', CARDS.s4.name, '1:1', `Subject: ${card.s4}. ${INK.kitchen}`); // the style reference is drawn first
[...ALL, 'rumour'].filter(c => c !== 's4').forEach(c => add('card', c, CARDS[c].name, '1:1', `Subject: ${must(card, c)}.${CARDS[c].rar === 'l' ? ' This is a legendary card: grander, more dramatic and more detailed than the rest.' : ''} ${INK[CARDS[c].el]}`));
KEEPERS.map(k => [k.id, k.name, k.el]).concat([['rival', 'Stranger', 'office']]).forEach(([k, n, el]) => add('keeper', k, n, '1:1', `Subject: head-and-shoulders portrait, facing the viewer, of ${must(keeper, k)}. ${INK[el]}`));
Object.keys(PLACES).forEach(k => add('place', k, PLACES[k].name, '16:9', `Subject: a wide view of ${must(place, k)}. Keep the lower middle calm, because a label sits there. ${INK.mixed}`));
Object.keys(CURIOS).forEach(k => add('curio', k, CURIOS[k].name, '1:1', `Subject: ${must(curio, k)}, one object on a flat yellow background. ${INK.kitchen}`));
add('dog', 'pickle', 'Pickle the dog', '1:1', `Subject: Pickle, a small scruffy white village mutt with one black ear standing up, a black patch over one eye and a green collar with a round yellow tag, sitting and hoping for food, tongue out, whole body visible. Plain flat meadow green background. ${INK.road}`);
add('hero', 'home', 'Home page', '1:1', `Subject: two original village women in flowered headscarves, one red and one blue, gossip over a huge plate of steaming pierogi. One whispers behind her hand, the other looks delightfully shocked. Two empty white speech bubbles float above them. In front sits Pickle, the same scruffy white dog with one black ear standing up, a black patch over one eye and a green collar with a round yellow tag, staring at the pierogi. Behind them a small white chapel with a red roof, two cottages and a picket fence, under a big egg-yolk yellow sun with red paper rays around the whole scene. A garland of folk flowers along the bottom. Round composition with empty space around it, on a plain flat very dark purple-black #1d1824 background.`);
Object.keys(COVERS).forEach(k => add('cover', k, COVERS[k].name, '3:4', `Subject: a card back design: ${must(cover, k)}. Symmetrical and simple. ${INK.mixed}`));

// The same pictures as 13 sheets, for the Gemini website: one request makes up to nine.
const SHEET_STYLE = STYLE.replace('One clear subject, large and centred, readable at thumbnail size.', 'In every picture: one clear subject, large and centred, readable at thumbnail size.').replace('Fill the whole frame edge to edge. ', '').replace('no border, no frame.', 'no captions.');
const BG = { kitchen: 'egg-yolk yellow', fence: 'bright blue', road: 'meadow green', choir: 'lilac', office: 'salmon' };
const cell = x => { const [k, id] = x.id.split('/');
  if (k === 'card') return `${card[id]}. Background: ${BG[CARDS[id].el]}.`;
  if (k === 'keeper') return `head-and-shoulders portrait of ${keeper[id]}. Background: ${BG[(KEEPERS.find(q => q.id === id) || { el: 'office' }).el]}.`;
  if (k === 'curio') return `${curio[id]}, a single object. Background: egg-yolk yellow.`;
  if (k === 'place') return `a wide view of ${place[id]}. Keep the lower middle calm.`;
  if (k === 'cover') return `a symmetrical pattern: ${cover[id]}. Background: red or blue.`; };
const of = k => list.filter(x => x.id.startsWith(k + '/')), byEl = ALL.concat('rumour').map(c => list.find(x => x.id === 'card/' + c)), square = [...byEl, ...of('keeper'), ...of('curio')], sheets = [];
const sheet = (items, cols, rows, aspect, shape) => sheets.push({ n: sheets.length + 1, cols, rows, aspect, items: items.map(x => x.id), prompt: `Create one single image with aspect ratio ${aspect}: a contact sheet of ${items.length} separate pictures in a strict grid of ${cols} columns and ${rows} rows. All cells are exactly the same size and ${shape}. Between the cells and all around the outside there is a thick, perfectly straight band of flat pure magenta (#ff00ff). Magenta appears nowhere else. Nothing crosses from one cell into another.\n\nStyle for all pictures: ${SHEET_STYLE}\nPaper colours: egg-yolk yellow #ffc21a, red #e3262e, orange #ff9d2e, blue #3fb7e8, dark blue #1459a8, meadow green #8fd14a, leaf green #1f9a50, lilac #b48be8, purple #5b2fb0, salmon #ff8f6b, white, black #17131c.\n\n${Array.from({ length: rows }, (_, r) => `Row ${r + 1}, left to right:\n` + items.slice(r * cols, r * cols + cols).map(x => '- ' + cell(x)).join('\n')).join('\n\n')}` });
for (let i = 0; i < square.length; i += 9) sheet(square.slice(i, i + 9), 3, 3, '1:1', 'square');
const pl = of('place'); for (let i = 0; i < pl.length; i += 6) sheet(pl.slice(i, i + 6), 2, 3, '1:1', 'wide (landscape)');
sheet(of('cover'), 3, 3, '3:4', 'upright (portrait, 3:4)');
sheets.push({ n: sheets.length + 1, cols: 1, rows: 1, aspect: '1:1', items: ['dog/pickle'], prompt: list.find(x => x.id === 'dog/pickle').prompt + '\nSquare picture.' });
sheets.push({ n: sheets.length + 1, cols: 1, rows: 1, aspect: '1:1', items: ['hero/home'], prompt: list.find(x => x.id === 'hero/home').prompt });
{ const all = sheets.flatMap(x => x.items); if (all.length !== list.length || new Set(all).size !== list.length || sheets.some(x => x.items.length !== x.cols * x.rows)) throw new Error('Sheets do not cover every picture once'); }
fs.writeFileSync('image-sheets.json', JSON.stringify(sheets, null, 1) + '\n');

fs.writeFileSync('images-to-generate.json', JSON.stringify({ styleReference: 'card/s4', images: list }, null, 1) + '\n');
const heads = { card: 'Cards', keeper: 'Neighbours', place: 'Places', curio: 'Curios', cover: 'Card backs', dog: 'The dog', hero: 'Home page' };
fs.writeFileSync('images-to-generate.md', `# Images to generate

${list.length} pictures for Pierogi & Plotki. There are three ways to make them.

## A. ${sheets.length} sheets on the Gemini website (no key)

Paste each prompt from \`image-sheets.json\` into Gemini, save the results in \`sheets/\` as
\`sheet-01.png\`, \`sheet-02.png\` and so on, then cut them up:

    pip install pillow
    python3 crop_sheets.py

## B. Let the script do it with a key

    export GEMINI_API_KEY=your-key
    python3 generate_images.py --only card/s4      # one picture first, to check the style
    python3 generate_images.py                     # then everything else

It saves into \`art/\`, skips what is already there, and can be stopped and restarted.

## C. Paste single prompts by hand

Paste a prompt into Nano Banana, save the picture in \`art/\` under the file name shown
(.png, .jpg or .webp all work), then run \`python3 generate_images.py --scan\`.
Make **Sunday Broth** first and attach it to the later prompts as the style reference.

The game uses whatever it finds and keeps its own drawings for the rest.
${Object.keys(heads).map(h => `\n# ${heads[h]}\n` + list.filter(x => x.id.startsWith(h + '/')).map(x => `\n## ${x.name}\n\nFile: \`${x.file}.png\`, shape ${x.aspect}\n\n\`\`\`\n${x.prompt}\n\`\`\`\n`).join('')).join('')}`);
console.log(`${list.length}` + ` images listed, ${sheets.length} sheets`);
