// Builds images-to-generate.json and images-to-generate.md from the game data,
// so prompts always match the cards. Run: node make_image_list.cjs
const fs = require('fs'), TB = require('./js/data.js'), { CARDS, ALL, EL, PLACES, KEEPERS, CURIOS, COVERS, RARITY } = TB;
const STYLE = 'Vintage matchbox label illustration, 1950s European offset print. Flat spot-colour inks only, bold simple shapes, thick dark navy (#201a44) outlines printed slightly out of register, a little halftone dot shading, visible paper grain. Warm, deadpan humour. One clear subject, large and centred, readable at thumbnail size. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame, no mock-up, no matchbox object.';
const INK = {
  sun: 'Inks: golden yellow #f8b61c background, vermilion #e5432d, pale yellow #ffe08a, off-white #fffaf0, navy #201a44.',
  rain: 'Inks: clear blue #3f8fd0 background, deep blue #1c4f9c, pale blue #bfe0f2, off-white #fffaf0, navy #201a44.',
  wind: 'Inks: sea green #58b79a background, orange #e8743b, pale mint #c4e8d6, off-white #fffaf0, navy #201a44.',
  frost: 'Inks: ice blue #a9d8ec background, periwinkle #5367b8, near-white blue #e2f3fa, off-white #fffaf0, navy #201a44.',
  storm: 'Inks: dusty pink #f3a5b4 background, deep violet #6c3a9c, mustard #f8d24a, off-white #fffaf0, navy #201a44.',
  mixed: 'Inks: teal #2f7f99, golden yellow #f8b61c, vermilion #e5432d, pale blue #a9d8ec, off-white #fffaf0, navy #201a44.',
};
const card = {
  s1: 'a black cat curled asleep on a red windowsill in a bright patch of sunlight, window behind it', s2: 'a slanting beam of sunlight crossing a dark room, full of floating dust motes, the corner of an old armchair at the bottom',
  s3: 'a huge red sun sinking behind a small city skyline, long golden reflections on water', s4: 'a smiling sun rising like steam out of a coffee cup on a saucer', s5: 'a person asleep in a striped hammock between two posts, straw hat over the face, sun high above',
  s6: 'a desert with a shimmering lake and palm tree that fade into wavy lines, clearly not real', s7: 'an angry red sun glaring down at a melting ice lolly and a wilting street', s8: 'a tiny man in a hat at sunset casting an enormous shadow that stretches to the viewer',
  s9: 'a maypole with ribbons and flowers in a meadow under a bright midnight sun', s10: 'a giant ornate clock face whose hands both point to twelve, with a blazing smiling sun for its centre',
  r1: 'a small sleepy cloud with a face letting go of a few polite drops over one puddle', r2: 'a broken roof gutter dripping one fat drop at a time into a tin bucket', r3: 'a large red umbrella seen from the side, holding off heavy rain, a dry circle beneath it',
  r4: 'an empty tram crossing a wet grey street under two flat clouds', r5: 'a small rowing boat with a person under an umbrella, dwarfed by a wall of slanting monsoon rain', r6: 'a family car floating down a flooded street between house rooftops', r7: 'rain hammering a corrugated tin roof, drops bouncing like musical notes, a cat sheltering below',
  r8: 'a single flower growing from cracked wet paving stones, curls of scent rising after rain', r9: 'a lighthouse half swallowed by thick flat banks of fog, its beam cut short', r10: 'a wooden ark-like house on a swollen sea under endless vertical rain at night',
  w1: 'a door blown wide open by a curling gust, letters and papers flying through it', w2: 'a red kite straining high above green hills, its tail full of bows', w3: 'a happy crumpled paper bag with a small smile flying past city windows', w4: 'a bowler hat blown one way while two opposite gusts of wind cross',
  w5: 'a cyclist lifted almost off the road by a tailwind, scarf streaming ahead', w6: 'a copper rooster weathervane on a rooftop, looking opinionated', w7: 'a hot desert wind carrying ribbons of sand over a camel and dunes', w8: 'a tumbleweed racing across an empty desert road past a cactus',
  w9: 'a snowy alpine ridge with a perfect arch of föhn cloud above it and warm wind pouring down to a small Swiss village', w10: 'a great swirling wind made of ribbons at night, sweeping past an empty wooden chair it refuses to sit in',
  f1: 'frost crystals growing like a flower across a dark window pane', f2: 'a snowman with a top hat between two fir trees in the first falling snow', f3: 'one enormous icicle hanging from a roof edge like a sword, dripping at the tip', f4: 'a night road with a gleaming invisible patch of black ice and a warning triangle',
  f5: 'a cottage buried in snow up to its glowing windows, a line of smoke from the chimney', f6: 'a cosy igloo with warm light at its entrance under green northern lights', f7: 'a flag frozen stiff mid-wave inside a block of ice', f8: 'an avalanche rolling down a mountain like a giant white wave towards tiny trees',
  f9: 'a round bear asleep in an underground den beneath deep snow', f10: 'a bare tree with one bird in a silent white landscape, a pale winter sun',
  t1: 'a purple wool jumper crackling with static sparks', t2: 'a huge brooding thundercloud with a grumpy face, tiny bolts beneath it', t3: 'a glowing ball of lightning coming in through a front door letterbox', t4: 'an open household fuse box, one fuse sparking violently',
  t5: 'a cow looking up from a field at a distant storm over the hills', t6: 'a colossal layered supercell storm rotating over a flat plain, one tiny cow lying down', t7: 'a lightning rod on a chimney, proudly struck by a zigzag bolt', t8: 'a dark city block in a power cut, with one candle burning in the foreground',
  t9: 'a violet tornado carrying a cow and a small house in circles', t10: 'a huge bearded thunder god dozing on a cloud with a mug, accidentally dropping a lightning bolt', puddle: 'a cheerful round puddle with a small smiling face and a few drops landing in it',
};
const place = {
  harbour: 'a small fishing harbour with sailing boats, pastel houses and gulls', garden: 'a tidy allotment garden with rows of flowers and a watering can', radio: 'a tall lattice radio tower on a hill sending out curved signal waves', cable: 'a red alpine cable car hanging from its cable before snowy peaks',
  green: 'a Victorian glass greenhouse full of plants', observ: 'a domed observatory at night with its telescope out, under a starry sky', laundry: 'trousers, a shirt and a towel drying on a line between two city buildings', glacier: 'a small red mountain hut beside a glacier',
  cinema: 'an old cinema facade at night with a row of glowing bulbs', pitch: 'a small floodlit five-a-side football pitch with a ball in front of the goal', phone: 'a red phone box in the rain beside a street lamp', market: 'a night market with striped awnings and strings of lanterns',
};
const keeper = {
  pia: 'a round smiling Italian grandmother with white hair in a bun, red dress and pearl necklace, sun rays behind her', otto: 'a tired middle-aged postman with a big white moustache and a red cap, satchel strap, rain behind him', zaza: 'a grinning young kite thief with wild dark hair and an orange scarf, a stolen kite behind her',
  brine: 'an elderly professor with untidy white hair, round glasses and a white coat, snowflakes behind him', volta: 'a laughing woman electrician with spiky black hair, yellow goggles and pink overalls, sparks behind her', twins: 'two young adult twins side by side, one sulking in a red rain hood, one laughing with windblown hair',
  isobar: 'an elegant fortune teller with a violet headscarf, closed eyes and red earrings, rings of pressure lines behind her', dario: 'a sleepy bearded night-shift worker with a flask of coffee, crescent moon behind him', nobody: 'a ghostly ship captain with no face, only two small lights for eyes under a wide captain\'s hat, stars behind him',
  weatherman: 'a television weatherman with perfect hair, an enormous fixed smile and a red tie, sun rays behind him', rival: 'a mysterious stranger in a hat and high collar, plain rays behind',
};
const curio = {
  whistle: 'a tin whistle with small sound marks', glass: 'a magnifying glass showing a snowflake through its lens', stone: 'a smooth grey stone with a crack that looks like a rising chart', brolly: 'a bent red umbrella blown inside out', redkite: 'a small red diamond kite with a bow tail', globe: 'a snow globe with one fir tree inside',
  spare: 'a single unlit red-tipped wooden match', coin: 'an old gold coin stamped with a cloud', lantern: 'a glowing porch lantern with a flame', barometer: 'a round brass barometer with one needle',
};
const cover = {
  plain: 'a half sun rising behind a single flat cloud, centred', stripe: 'red and cream awning stripes with a scalloped cream edge at the top', dots: 'scattered red, yellow and cream confetti dots', checks: 'a teal and cream checkerboard café floor with one smiling red circle in the middle', drops: 'a neat repeating pattern of cream and yellow raindrops',
  flakes: 'a neat repeating pattern of different snowflakes', waves: 'stacked repeating waves in cream and yellow', sparks: 'one large red lightning bolt on dark navy with small cream sparks', rays: 'a smiling sun in the centre with rays reaching every edge',
};
const list = [], add = (kind, id, name, aspect, prompt) => list.push({ id: `${kind}/${id}`, file: `${kind}-${id}`, name, aspect, prompt: `${prompt}\n${STYLE}` });
const must = (o, k) => { if (!o[k]) throw new Error('No prompt for ' + k); return o[k]; };
add('card', 's4', CARDS.s4.name, '1:1', `Subject: ${card.s4}. ${INK.sun}`); // the style reference is drawn first
[...ALL, 'puddle'].filter(c => c !== 's4').forEach(c => add('card', c, CARDS[c].name, '1:1', `Subject: ${must(card, c)}.${CARDS[c].rar === 'l' ? ' This is a legendary card: grander, more dramatic and more detailed than the rest.' : ''} ${INK[CARDS[c].el]}`));
KEEPERS.map(k => [k.id, k.name, k.el]).concat([['rival', 'Street rival', 'wind']]).forEach(([k, n, el]) => add('keeper', k, n, '1:1', `Subject: head-and-shoulders portrait, facing the viewer, of ${must(keeper, k)}. ${INK[el]}`));
Object.keys(PLACES).forEach(k => add('place', k, PLACES[k].name, '16:9', `Subject: a wide view of ${must(place, k)}. Keep the lower middle calm, because a label sits there. ${INK.mixed}`));
Object.keys(CURIOS).forEach(k => add('curio', k, CURIOS[k].name, '1:1', `Subject: ${must(curio, k)}, one object on a flat yellow background. ${INK.sun}`));
Object.keys(COVERS).forEach(k => add('cover', k, COVERS[k].name, '3:4', `Subject: a card back design: ${must(cover, k)}. Symmetrical and simple. ${INK.mixed}`));
fs.writeFileSync('images-to-generate.json', JSON.stringify({ styleReference: 'card/s4', images: list }, null, 1) + '\n');
const heads = { card: 'Cards', keeper: 'Keepers', place: 'Places', curio: 'Curios', cover: 'Matchbox covers' };
fs.writeFileSync('images-to-generate.md', `# Images to generate

${list.length} pictures for Tempo Brutto. There are two ways to make them.

## A. Let the script do it

    export GEMINI_API_KEY=your-key
    python3 generate_images.py --only card/s4      # one picture first, to check the style
    python3 generate_images.py                     # then everything else

It saves into \`art/\`, skips what is already there, and can be stopped and restarted.

## B. Paste prompts by hand

Paste a prompt into Nano Banana, save the picture in \`art/\` under the file name shown
(.png, .jpg or .webp all work), then run \`python3 generate_images.py --scan\`.
Make **Sunday Morning** first and attach it to the later prompts as the style reference.

The game uses whatever it finds and keeps its own drawings for the rest.
${Object.keys(heads).map(h => `\n# ${heads[h]}\n` + list.filter(x => x.id.startsWith(h + '/')).map(x => `\n## ${x.name}\n\nFile: \`${x.file}.png\`, shape ${x.aspect}\n\n\`\`\`\n${x.prompt}\n\`\`\`\n`).join('')).join('')}`);
console.log(list.length + ' images listed');
