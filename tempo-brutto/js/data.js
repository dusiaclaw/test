// All game content: cards, phenomena, places, keepers, curios, feats, covers.
// Rules text lives here; what the text *does* lives in engine.js under the same id.
(function (root) {
  const EL = {
    sun: { name: 'Sun' }, rain: { name: 'Rain' }, wind: { name: 'Wind' },
    frost: { name: 'Frost' }, storm: { name: 'Storm' },
  };

  // id | element | cost | power | rarity (c u r l) | name | rules | flavour | locked behind keeper
  const rows = [
    ['s1','sun',1,2,'c','Windowsill Light','Reveal: your other cards here get +1.','Warm on one side, like a cat.'],
    ['s2','sun',1,1,'u','Dust Motes','End of turn: +1.','They were always there. Now you can see them.'],
    ['s3','sun',2,3,'c','Golden Hour','Reveal: your newest other card here gets +2.','Everyone looks better. Nobody mentions it.'],
    ['s4','sun',3,5,'c','Sunday Morning','','No bells until ten.'],
    ['s5','sun',2,3,'c','Siesta','+3 while it is your only card here.','Do not knock.'],
    ['s6','sun',3,3,'r','Mirage','Reveal: copies the power of the strongest enemy card here, if higher.','You were sure there was a lake.','pia'],
    ['s7','sun',4,5,'u','Heatwave','Reveal: enemy cards here get -1. Your other Sun cards here get +1.','Day six. The butter has given up.'],
    ['s8','sun',4,4,'u','Long Shadow','+2 for each enemy card here.','Taller than you will ever be.'],
    ['s9','sun',5,6,'r','Midsummer','Your other cards here have +2.','It forgets to get dark.'],
    ['s10','sun',5,1,'l','Noon Without End','Your total here is doubled.','All the clocks agreed, for once.','weatherman'],

    ['r1','rain',1,1,'c','Drizzle','Reveal: adds a Puddle to each of your other places.','Not enough for an umbrella. Too much for hair.'],
    ['r2','rain',2,2,'u','Leaky Gutter','End of turn: another of your cards here gets +1.','Plink.'],
    ['r3','rain',2,3,'u','Umbrella Weather','Your cards here can\'t lose power.','Forgotten on every train in the country.'],
    ['r4','rain',2,4,'c','Grey Tuesday','','It is what it is.'],
    ['r5','rain',5,6,'r','Monsoon','Reveal: adds a Puddle to each place. Then all your Puddles get +1.','It arrives on time, and brings everyone.','otto'],
    ['r6','rain',4,6,'u','Flash Flood','Reveal: washes away every Puddle and 1-cost card here, both sides. +1 for each.','The street is a river with parked cars in it.'],
    ['r7','rain',3,3,'r','Tin Roof','Reveal: repeats the Reveal of your previous card here.','Louder every time it says it.'],
    ['r8','rain',1,2,'c','Petrichor','+2 while you have a Sun card here.','The smell of a street saying thanks.'],
    ['r9','rain',3,4,'r','Fog Bank','Enemy Reveals here do nothing.','The harbour is still there. Probably.'],
    ['r10','rain',6,7,'l','The Hundred-Year Rain','Reveal: +1 for each other Rain card and Puddle you have in play.','Grandfather said it would come back.','twins'],

    ['w1','wind',1,2,'c','Draught','Reveal: your newest other card here blows to the next place and gets +2.','Somebody left a door open in March.'],
    ['w2','wind',2,2,'c','Kite Day','When this moves: +3.','Hold on. No, hold on.'],
    ['w3','wind',1,1,'c','Paper Bag','End of turn: blows to the next place and gets +1.','It has seen more of the city than you.'],
    ['w4','wind',3,5,'u','Crosswind','Reveal: the newest enemy card here blows to the next place.','The hat went left. The man went right.'],
    ['w5','wind',2,2,'u','Tailwind','Reveal: next turn your cards cost 1 less (never below 1).','Every light was green.'],
    ['w6','wind',3,3,'c','Weathervane','Reveal: +2 for each place you are losing.','The rooster has an opinion.'],
    ['w7','wind',4,6,'u','Sirocco','Reveal: pulls your newest card from each other place to here. They get +1.','There is Sahara on the car again.'],
    ['w8','wind',3,3,'r','Tumbleweed','+1 for each time any card has moved this match.','Going nowhere, extremely fast.'],
    ['w9','wind',5,7,'r','Föhn','Reveal: your cards in other places get +1, or +2 if they have moved.','Headaches in the valley, blue sky on the peaks.','zaza'],
    ['w10','wind',6,9,'l','The Wind That Never Sat Down','End of turn: moves to the place you are losing by most and gets +1.','Offered a chair in 1911. Declined.','nobody'],

    ['f1','frost',1,1,'c','Frost Flower','Reveal: freezes the newest enemy card here.','Drawn on the glass by nobody.'],
    ['f2','frost',2,2,'c','First Snow','Reveal: enemy cards here get -1.','The whole school ran to the window.'],
    ['f3','frost',2,6,'c','Icicle','End of turn: -1.','A sword with a deadline.'],
    ['f4','frost',3,4,'u','Black Ice','Enemy cards arriving here get -1.','You will not see it. That is the point.'],
    ['f5','frost',4,7,'c','Snowed In','','Soup, cards, no school.'],
    ['f6','frost',3,4,'u','Igloo','Your cards here can\'t be frozen, blown away or destroyed by the enemy.','Surprisingly cosy. Mind your head.'],
    ['f7','frost',4,4,'r','Deep Freeze','Reveal: freezes every enemy card here.','Even the flag stopped mid-wave.','brine'],
    ['f8','frost',5,7,'r','Avalanche','Reveal: frozen enemy cards everywhere get -2.','Someone sneezed.'],
    ['f9','frost',2,1,'u','Hibernation','Start of the last turn: +6.','Back in spring. Do not touch the acorns.'],
    ['f10','frost',5,8,'l','The Quiet Winter','Reveal: closes this place. Nobody can play here any more.','You could hear a snowflake change its mind.','isobar'],

    ['t1','storm',1,1,'c','Static','Reveal: a random enemy card here gets -2.','Never trust a wool jumper.'],
    ['t2','storm',2,2,'u','Thunderhead','+2 whenever a card is destroyed.','It has been building since lunch.'],
    ['t3','storm',3,3,'u','Ball Lightning','Reveal: destroys the weakest enemy card here if it has 3 power or less.','It came in through the letterbox.'],
    ['t4','storm',2,3,'u','Fuse Box','Reveal: destroys your weakest other card here and gets +4.','Which one was the fridge?'],
    ['t5','storm',2,2,'c','Distant Rumble','Reveal: next turn you get 1 extra match.','Count the seconds. Divide by three.'],
    ['t6','storm',5,9,'c','Supercell','','The cows lay down an hour ago.'],
    ['t7','storm',2,1,'r','Lightning Rod','When destroyed: your cards in play get +2.','It has one job, and loves it.','volta'],
    ['t8','storm',4,5,'r','Power Cut','Reveal: next turn the enemy gets 1 match fewer.','Candles are in the drawer. No, the other drawer.'],
    ['t9','storm',4,6,'u','Tornado Watch','Reveal: every other card here, both sides, blows to another place.','Not a warning. A watch. There is a difference.'],
    ['t10','storm',6,8,'l','Thunder God\'s Day Off','Reveal: the strongest enemy card in every place gets -3.','Even resting, he drops things.','dario'],
  ];
  const CARDS = {};
  rows.forEach(r => { CARDS[r[0]] = { id: r[0], el: r[1], cost: r[2], power: r[3], rar: r[4], name: r[5], text: r[6], flavour: r[7], lock: r[8] || null }; });
  CARDS.puddle = { id: 'puddle', el: 'rain', cost: 0, power: 1, rar: 't', name: 'Puddle', text: 'Counts as Rain.', flavour: 'Jump.', token: true };
  // Shorter names for the small cards on the table
  Object.entries({ s10: 'Noon', r10: 'Hundred-Year Rain', w10: 'Restless Wind', f10: 'Quiet Winter', t10: 'Day Off' }).forEach(([k, v]) => { CARDS[k].short = v; });
  const ALL = rows.map(r => r[0]);
  const RARITY = {
    c: { name: 'Common', price: 40 }, u: { name: 'Uncommon', price: 90 },
    r: { name: 'Rare', price: 180 }, l: { name: 'Legendary', price: 420 },
  };

  // Phenomena: two weathers of yours in one place react, once per match and place,
  // at most two pairs per place. Long Spell and Perfect Storm come on top.
  const PHEN = {
    rainbow:  { pair: ['sun','rain'],   name: 'Rainbow',        text: 'Your cards here get +1.' },
    breeze:   { pair: ['sun','wind'],   name: 'Sea Breeze',     text: 'Draw a card. This place gets +1.' },
    thaw:     { pair: ['sun','frost'],  name: 'Thaw',           text: 'Unfreezes your cards everywhere. This place gets +2.' },
    heat:     { pair: ['sun','storm'],  name: 'Heat Lightning', text: 'The strongest enemy card here gets -3.' },
    squall:   { pair: ['rain','wind'],  name: 'Squall',         text: 'The weakest enemy card here gets -1 and blows to the next place.' },
    snowfall: { pair: ['rain','frost'], name: 'Snowfall',       text: 'Enemy cards here get -1.' },
    burst:    { pair: ['rain','storm'], name: 'Cloudburst',     text: 'This place gets +3.' },
    blizzard: { pair: ['wind','frost'], name: 'Blizzard',       text: 'Freezes the strongest enemy card here.' },
    cyclone:  { pair: ['wind','storm'], name: 'Cyclone',        text: 'Destroys the weakest enemy card here if it has 2 power or less.' },
    hail:     { pair: ['frost','storm'],name: 'Hail',           text: 'One enemy card in every place gets -1.' },
    spell:    { same: 3,                name: 'Long Spell',     text: 'Three of the same weather: this place gets +4.' },
    perfect:  { diff: 4,                name: 'Perfect Storm',  text: 'Four different weathers: this place gets +5.' },
  };

  const PLACES = {
    harbour:  { name: 'Harbour Town',   text: 'Rain and Wind cards here have +1.' },
    garden:   { name: 'Allotment',      text: 'End of turn: Sun cards here get +1.' },
    radio:    { name: 'Radio Tower',    text: 'Each phenomenon here happens twice.' },
    cable:    { name: 'Cable Car',      text: 'End of turn: the newest card on each side moves to the next place.' },
    green:    { name: 'Greenhouse',     text: 'Cards here can\'t be frozen. Frost cards have -2.' },
    observ:   { name: 'Observatory',    text: 'Cards here that cost 4 or more have +2.' },
    laundry:  { name: 'Laundry Line',   text: 'The first time you play here, draw a card.' },
    glacier:  { name: 'Glacier Hut',    text: 'Cards here have -1. Frost cards have +1 instead.' },
    cinema:   { name: 'Old Cinema',     text: 'Reveals here happen twice.' },
    pitch:    { name: 'Football Pitch', text: 'First side with four cards here gets +4.' },
    phone:    { name: 'Phone Box',      text: 'Only two cards fit on each side.' },
    market:   { name: 'Night Market',   text: 'Win this place for 20 extra embers.' },
  };

  const KEEPERS = [
    { id: 'pia', name: 'Nonna Pia', what: 'Keeps Sundays in a biscuit tin.', el: 'sun', skill: .02, prize: 's6', cover: null,
      deck: ['s1','s2','s3','s4','s5','s7','r8','r4','r1','s8','w2','f5'], hi: 'Sit. Eat something. Then lose.', win: 'You need more sun. And more pasta.', lose: 'Bravo. Take one. Not that one. That one.' },
    { id: 'otto', name: 'Otto the Postman', what: 'Forty years, never once dry.', el: 'rain', skill: .15, prize: 'r5', cover: 'drops',
      deck: ['r1','r2','r3','r4','r8','r6','s1','s3','s4','f2','t5','t6'], hi: 'Sign here, here, and in this puddle.', win: 'Return to sender.', lose: 'Well. You have been served.' },
    { id: 'zaza', name: 'Zaza Kite-Thief', what: 'Owns 212 kites. Bought none.', el: 'wind', skill: .25, prize: 'w9', cover: null,
      deck: ['w1','w2','w3','w4','w5','w6','w7','w8','s1','s3','f3','t6'], hi: 'Is that hat attached to you?', win: 'Finders, keepers, runners.', lose: 'Fine! I was going to drop that one anyway.' },
    { id: 'brine', name: 'Professor Brine', what: 'Has catalogued 9,000 snowflakes. Two matched.', el: 'frost', skill: .42, curio: 'globe', prize: 'f7', cover: 'flakes',
      deck: ['s7','f7','f3','f4','f5','f6','f8','f9','t2','r1','w4','r3'], hi: 'Please do not breathe on the exhibits.', win: 'As my notes predicted.', lose: 'Fascinating. I shall need a new notebook.' },
    { id: 'volta', name: 'Volta', what: 'An electrician. Mostly.', el: 'storm', skill: .5, curio: 'lantern', prize: 't7', cover: null,
      deck: ['t1','t2','f4','t7','t5','t6','t8','t9','r1','r6','w3','s5'], hi: 'It is safe. I licked it.', win: 'And that is why we wear rubber shoes.', lose: 'Ha! That tingled.' },
    { id: 'twins', name: 'Nim and Bo', what: 'One brings the rain, the other moves it.', el: 'rain', skill: .62, curio: 'brolly', prize: 'r10', cover: 'waves',
      deck: ['f2','r10','r7','r8','t2','w1','w3','w4','w6','w8','s3','f5'], hi: 'We never fight. / Yes we do.', win: 'We won. / I won.', lose: 'His fault. / Her fault.' },
    { id: 'isobar', name: 'Madame Isobar', what: 'Reads pressure the way others read palms.', el: 'frost', skill: .72, curio: 'whistle', prize: 'f10', cover: null,
      deck: ['s2','s6','s9','s1','w9','f10','f4','f5','f7','t2','r9','t1'], hi: 'I felt you coming. In my left knee.', win: 'A ridge of high disappointment.', lose: 'The needle never lies, sadly.' },
    { id: 'dario', name: 'Dario, Night Shift', what: 'Someone has to switch on the thunder.', el: 'storm', skill: .78, curio: 'spare', prize: 't10', cover: 'sparks',
      deck: ['t4','t3','s8','t5','t6','w3','s1','t10','r5','r9','r3','t2'], hi: 'Quietly please, people are sleeping.', win: 'Another quiet night.', lose: 'I am putting that in the logbook.' },
    { id: 'nobody', name: 'Captain Nobody', what: 'Sailed off the map in 1911. Liked it there.', el: 'wind', skill: .88, curio: 'redkite', prize: 'w10', cover: null,
      deck: ['w1','w4','w3','r9','w9','w8','w7','s2','w10','f5','s4','f3'], hi: 'Heading? Yes.', win: 'All hands to nowhere.', lose: 'You have the wheel. There is no wheel.' },
    { id: 'weatherman', name: 'The Weatherman', what: 'He does not predict it. He decides it.', el: 'sun', skill: 1, curio: 'lantern', prize: 's10', cover: 'rays',
      deck: ['s1','s6','s9','r1','r5','w4','w9','f1','f10','t3','t10','t5'], hi: 'And now, tomorrow.', win: 'Exactly as forecast.', lose: 'Well. I did not see that coming.' },
  ];

  const CURIOS = {
    whistle:   { name: 'Tin Whistle',     text: 'Your opening hand has 1 extra card.' },
    glass:     { name: 'Magnifying Glass',text: 'Your first phenomenon each match also gives its place +2.' },
    stone:     { name: 'Weather Stone',   text: 'If you are losing two places when the last turn starts, your cards in play get +1.' },
    brolly:    { name: 'Bent Umbrella',   text: 'You start with a Puddle in a random place.' },
    redkite:   { name: 'Red Kite',        text: 'The first time each of your cards moves, it gets +1.' },
    globe:     { name: 'Snow Globe',      text: 'Your first Frost card each match gets +2.' },
    spare:     { name: 'Spare Match',     text: 'You get 1 extra match on turn 2.' },
    coin:      { name: 'Lucky Coin',      text: '25% more embers from wins.' },
    lantern:   { name: 'Porch Lantern',   text: 'You get 1 extra match on the last turn.' },
    barometer: { name: 'Brass Barometer', text: 'You see all three places from the start.' },
  };
  const FEATS = [
    { id: 'win1',   text: 'Win a match',                               stat: 'wins', n: 1,   curio: 'whistle' },
    { id: 'phen6',  text: 'Discover 6 phenomena',                      stat: 'phenFound', n: 6, curio: 'glass' },
    { id: 'phen12', text: 'Discover all 12 phenomena',                 stat: 'phenFound', n: 12, curio: 'stone' },
    { id: 'puddle', text: 'Have 5 Puddles in play at the end of a match', stat: 'bestPuddles', n: 5, curio: 'brolly' },
    { id: 'move6',  text: 'Move your cards 6 times in one match',      stat: 'bestMoves', n: 6, curio: 'redkite' },
    { id: 'freeze', text: 'Freeze 4 enemy cards in one match',         stat: 'bestFreeze', n: 4, curio: 'globe' },
    { id: 'kill',   text: 'Destroy 3 cards in one match',              stat: 'bestKills', n: 3, curio: 'spare' },
    { id: 'sell10', text: 'Sell 10 cards at the market',               stat: 'sold', n: 10, curio: 'coin' },
    { id: 'stake4', text: 'Win a match with the stakes at 4',          stat: 'bigWins', n: 1, curio: 'lantern' },
    { id: 'keep5',  text: 'Beat 5 keepers',                            stat: 'keepers', n: 5, curio: 'barometer' },
  ];

  const COVERS = {
    plain:  { name: 'House label', price: 0 },
    stripe: { name: 'Awning', price: 150 },
    dots:   { name: 'Confetti', price: 150 },
    checks: { name: 'Café floor', price: 250 },
    drops:  { name: 'Otto\'s round', from: 'otto' },
    flakes: { name: 'Brine\'s collection', from: 'brine' },
    waves:  { name: 'Twin tide', from: 'twins' },
    sparks: { name: 'Night shift', from: 'dario' },
    rays:   { name: 'Forecast', from: 'weatherman' },
  };

  const FINISH = [
    { name: 'Plain' }, { name: 'Two-tone', need: 2 }, { name: 'Gilt', need: 3 }, { name: 'Aurora', need: 4 },
  ];

  const BUNDLES = {
    penny: { name: 'Penny bundle', price: 130, n: 3, odds: { c: .70, u: .23, r: .07 }, text: 'Three cards from any weather.' },
    front: { name: 'Front bundle', price: 200, n: 4, odds: { c: .60, u: .28, r: .12 }, text: 'Four cards from the weather you pick.', pick: true },
    gilt:  { name: 'Gilt bundle',  price: 380, n: 4, odds: { c: .35, u: .45, r: .17, l: .03 }, sure: 'r', text: 'Four cards, at least one rare.' },
  };

  const STARTER = ['s1','s3','s4','r1','r4','r8','w2','w3','f2','f5','t1','t6'];
  const STARTER_EXTRA = ['t5','f3','w1'];

  const ERRANDS = [
    { k: 'win', n: [2,3], text: n => `Win ${n} matches`, pay: n => 30 * n },
    { k: 'phen', n: [6,10], text: n => `Cause ${n} phenomena`, pay: n => 8 * n },
    { k: 'sun', n: [6,10], text: n => `Play ${n} Sun cards`, pay: n => 7 * n },
    { k: 'rain', n: [6,10], text: n => `Play ${n} Rain cards`, pay: n => 7 * n },
    { k: 'wind', n: [6,10], text: n => `Play ${n} Wind cards`, pay: n => 7 * n },
    { k: 'frost', n: [6,10], text: n => `Play ${n} Frost cards`, pay: n => 7 * n },
    { k: 'storm', n: [6,10], text: n => `Play ${n} Storm cards`, pay: n => 7 * n },
    { k: 'big', n: [2,3], text: n => `Win ${n} places with 20 power or more`, pay: n => 30 * n },
    { k: 'move', n: [5,9], text: n => `Move your cards ${n} times`, pay: n => 8 * n },
    { k: 'freeze', n: [3,6], text: n => `Freeze ${n} enemy cards`, pay: n => 12 * n },
  ];

  const RIVALS = ['The Umbrella Salesman','Aunt Mistral','Tram Driver No. 9','A Suspicious Heron','The Baker, 4 a.m.','Two Nuns on a Moped','Ex-Champion Gino','The Lost Tourist','Signora Grandine','Lift Operator Lutz','A Child With Opinions','The Understudy'];

  root.TB = root.TB || {};
  Object.assign(root.TB, { EL, CARDS, ALL, RARITY, PHEN, PLACES, KEEPERS, CURIOS, FEATS, COVERS, FINISH, BUNDLES, STARTER, STARTER_EXTRA, ERRANDS, RIVALS });
  if (typeof module !== 'undefined') module.exports = root.TB;
})(typeof window !== 'undefined' ? window : globalThis);
