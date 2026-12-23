// All game content, in English and Polish. What a card *does* lives in engine.js
// under the same id. Text pairs are [English, Polish]; TB.setLang picks one.
(function (root) {
  const EL = { kitchen: ['Kitchen', 'Kuchnia'], fence: ['Fence', 'Płot'], road: ['Road', 'Droga'], choir: ['Choir', 'Chór'], office: ['Office', 'Urząd'] };
  const none = ['', ''];
  // id, group, cost, power, rarity, name, rules, flavour, guarded by
  const rows = [
    ['s1','kitchen',1,2,'c',['Pot of Barszcz','Garnek barszczu'],['Arrival: your other cards here get +1.','Wejście: twoje inne karty tutaj dostają +1.'],['It stains. So does the memory.','Plami. Wspomnienia też.']],
    ['s2','kitchen',1,1,'u',['Sourdough Starter','Zakwas'],['End of turn: +1.','Koniec tury: +1.'],['Older than the mayor, and better company.','Starszy od sołtysa i milszy w rozmowie.']],
    ['s3','kitchen',2,3,'c',['Second Helping','Dokładka'],['Arrival: your newest other card here gets +2.','Wejście: twoja najnowsza inna karta tutaj dostaje +2.'],['"No, thank you" is not a recognised answer.','„Dziękuję, nie” nie jest odpowiedzią.']],
    ['s4','kitchen',3,5,'c',['Sunday Broth','Niedzielny rosół'],none,['Served at one. Not at five past one.','O pierwszej. Nie pięć po pierwszej.']],
    ['s5','kitchen',2,3,'c',['Secret Recipe','Tajny przepis'],['+3 while it is your only card here.','+3, dopóki to twoja jedyna karta tutaj.'],['The secret is butter. You heard nothing.','Sekret to masło. Nic nie słyszałeś.']],
    ['s6','kitchen',3,3,'r',['Borrowed Recipe','Podpatrzony przepis'],['Arrival: copies the power of the strongest enemy card here, if higher.','Wejście: przejmuje siłę najsilniejszej karty rywala tutaj, jeśli jest większa.'],['Any similarity to Auntie\'s is a coincidence.','Podobieństwo do ciocinego jest przypadkowe.'],'jadzia'],
    ['s7','kitchen',4,5,'u',['Grated Horseradish','Tarty chrzan'],['Arrival: enemy cards here get -1. Your other Kitchen cards here get +1.','Wejście: karty rywala tutaj dostają -1. Twoje inne karty Kuchni tutaj dostają +1.'],['Nobody is crying. It is the horseradish.','Nikt nie płacze. To chrzan.']],
    ['s8','kitchen',4,4,'u',['Uninvited Guests','Niezapowiedziani goście'],['+2 for each enemy card here.','+2 za każdą kartę rywala tutaj.'],['Eleven of them. The cake was for six.','Jedenaścioro. Ciasto było na sześć osób.']],
    ['s9','kitchen',5,6,'r',['The Good Tablecloth','Odświętny obrus'],['Your other cards here have +2.','Twoje inne karty tutaj mają +2.'],['Sit up straight. It came out of the cupboard.','Wyprostuj się. Wyjęła go z szafy.']],
    ['s10','kitchen',5,1,'l',['Mountain of Pierogi','Góra pierogów'],['Your total here is doubled.','Twoja suma tutaj się podwaja.'],['Nobody has ever seen the summit.','Nikt nigdy nie widział szczytu.'],'onufry'],

    ['r1','fence',1,1,'c',['Did You Hear?','Słyszałaś?'],['Arrival: adds a Rumour to each of your other places.','Wejście: dodaje Plotkę w każdym innym twoim miejscu.'],['I am not one to gossip, but sit down.','Ja nie plotkuję, ale usiądź.']],
    ['r2','fence',2,2,'u',['Neighbourly Advice','Sąsiedzka rada'],['End of turn: another of your cards here gets +1.','Koniec tury: inna twoja karta tutaj dostaje +1.'],['Free, frequent, and never requested.','Darmowa, częsta, nieproszona.']],
    ['r3','fence',2,3,'u',['Tall Hedge','Wysoki żywopłot'],['Your cards here can\'t lose power.','Twoje karty tutaj nie mogą tracić siły.'],['Planted for privacy. Watered out of spite.','Posadzony dla spokoju. Podlewany ze złości.']],
    ['r4','fence',2,4,'c',['Garden Gnome','Krasnal ogrodowy'],none,['He saw everything. He is waiting for an offer.','Widział wszystko. Czeka na propozycję.']],
    ['r5','fence',5,6,'r',['The Whole Village Knows','Cała wieś wie'],['Arrival: adds a Rumour to each place. Then all your Rumours get +1.','Wejście: dodaje Plotkę w każdym miejscu. Potem wszystkie twoje Plotki dostają +1.'],['You were told last, as a courtesy.','Tobie powiedzieli na końcu, z grzeczności.'],'zenon'],
    ['r6','fence',4,6,'u',['The Truth Comes Out','Prawda wychodzi na jaw'],['Arrival: removes all Rumours and 1-cost cards here. +1 for each.','Wejście: usuwa stąd wszystkie Plotki i karty za 1, po obu stronach. +1 za każdą.'],['Everyone preferred the rumour.','Wszyscy woleli plotkę.']],
    ['r7','fence',3,3,'r',['As I Was Saying','Jak już mówiłam'],['Arrival: repeats the Arrival of your previous card here.','Wejście: powtarza Wejście twojej poprzedniej karty tutaj.'],['Version four. The horse is now two horses.','Wersja czwarta. Koń to już dwa konie.']],
    ['r8','fence',1,2,'c',['Cat on the Fence','Kot na płocie'],['+2 while you have a Kitchen card here.','+2, dopóki masz tutaj kartę Kuchni.'],['Belongs to no one. Is fed by nine households.','Niczyj. Karmiony w dziewięciu domach.']],
    ['r9','fence',3,4,'r',['Drawn Curtains','Zaciągnięte zasłony'],['Enemy Arrivals here do nothing.','Wejścia rywala tutaj nie działają.'],['Which only made it more interesting.','Przez co zrobiło się jeszcze ciekawiej.']],
    ['r10','fence',6,7,'l',['Chronicle of Everything','Kronika wszystkiego'],['Arrival: +1 for each other Fence card and Rumour you have in play.','Wejście: +1 za każdą inną twoją kartę Płotu i Plotkę w grze.'],['Forty volumes. You are in twelve of them.','Czterdzieści tomów. Jesteś w dwunastu.'],'gawron'],

    ['w1','road',1,2,'c',['A Lift into Town','Podwózka'],['Arrival: your newest other card here moves to the next place and gets +2.','Wejście: twoja najnowsza inna karta tutaj przenosi się do następnego miejsca i dostaje +2.'],['Hold the goose.','Potrzymaj gęś.']],
    ['w2','road',2,2,'c',['Bike with No Brakes','Rower bez hamulców'],['When this moves: +3.','Gdy się przenosi: +3.'],['The pond is the brake.','Hamulcem jest staw.']],
    ['w3','road',1,1,'c',['Runaway Hen','Zbiegła kura'],['End of turn: moves to the next place and gets +1.','Koniec tury: przenosi się do następnego miejsca i dostaje +1.'],['She has plans. They do not include soup.','Ma plany. Rosołu w nich nie ma.']],
    ['w4','road',3,5,'u',['Detour','Objazd'],['Arrival: the newest enemy card here moves to the next place.','Wejście: najnowsza karta rywala tutaj przenosi się do następnego miejsca.'],['Temporary since 1994.','Tymczasowy od 1994 roku.']],
    ['w5','road',2,2,'u',['Shortcut Through the Field','Skrót przez pole'],['Arrival: next turn your cards cost 1 less (never below 1).','Wejście: w następnej turze twoje karty kosztują o 1 mniej (minimum 1).'],['Ignore the bull. He ignores nobody.','Nie zwracaj uwagi na byka. On zwróci na ciebie.']],
    ['w6','road',3,3,'c',['Crooked Signpost','Krzywy drogowskaz'],['Arrival: +2 for each place you are losing.','Wejście: +2 za każde miejsce, w którym przegrywasz.'],['All roads lead to Zenon\'s yard.','Wszystkie drogi prowadzą na podwórko Zenona.']],
    ['w7','road',4,6,'u',['The 6:40 Bus','Autobus o 6:40'],['Arrival: pulls your newest card from each other place to here. They get +1.','Wejście: ściąga tu twoją najnowszą kartę z każdego innego miejsca. Dostają +1.'],['Leaves at 6:35 or 7:20.','Odjeżdża o 6:35 albo o 7:20.']],
    ['w8','road',3,3,'r',['Grandpa\'s Tractor','Traktor dziadka'],['+1 for each time any card has moved this game.','+1 za każde przeniesienie dowolnej karty w tej grze.'],['Top speed: eventually.','Prędkość maksymalna: kiedyś dojedzie.']],
    ['w9','road',5,7,'r',['Harvest Parade','Korowód dożynkowy'],['Arrival: your cards in other places get +1, or +2 if they have moved.','Wejście: twoje karty w innych miejscach dostają +1, albo +2, jeśli się przenosiły.'],['The wreath has its own trailer.','Wieniec ma własną przyczepę.'],'krysia'],
    ['w10','road',6,9,'l',['The Stork Comes Back','Bocian zawsze wraca'],['End of turn: moves to the place you are losing by most and gets +1.','Koniec tury: przenosi się tam, gdzie przegrywasz najwyżej, i dostaje +1.'],['Every spring he looks at the village and sighs.','Co wiosnę patrzy na wieś i wzdycha.'],'warsaw'],

    ['f1','choir',1,1,'c',['Hush!','Cicho tam!'],['Arrival: the newest enemy card here is left speechless.','Wejście: najnowszą kartę rywala tutaj zatyka.'],['It came from the third row. It always does.','Z trzeciego rzędu. Jak zawsze.']],
    ['f2','choir',2,2,'c',['False Note','Fałszywa nuta'],['Arrival: enemy cards here get -1.','Wejście: karty rywala tutaj dostają -1.'],['Held with great confidence.','Ciągnięta z wielką pewnością siebie.']],
    ['f3','choir',2,6,'c',['Very High C','Bardzo wysokie C'],['End of turn: -1.','Koniec tury: -1.'],['The windows held. Mostly.','Szyby wytrzymały. Prawie wszystkie.']],
    ['f4','choir',3,4,'u',['Disapproving Look','Karcące spojrzenie'],['Enemy cards arriving here get -1.','Karty rywala, które się tu pojawiają, dostają -1.'],['You are wearing that?','W tym przyszłaś?']],
    ['f5','choir',4,7,'c',['Brass Band','Orkiestra dęta'],none,['They know two songs, and one is long.','Znają dwie melodie, w tym jedną długą.']],
    ['f6','choir',3,4,'u',['My Usual Seat','Moje stałe miejsce'],['Your cards here can\'t be left speechless, moved or removed by the enemy.','Rywal nie może zatkać, przenieść ani usunąć twoich kart tutaj.'],['Since 1971. Try it.','Od 1971. Spróbuj tylko.']],
    ['f7','choir',4,4,'r',['The Big Bell','Wielki dzwon'],['Arrival: leaves every enemy card here speechless.','Wejście: zatyka wszystkie karty rywala tutaj.'],['Audible in three counties, and in your teeth.','Słychać go w trzech powiatach i w zębach.'],'walenty'],
    ['f8','choir',5,7,'r',['Forty-Verse Song','Pieśń na czterdzieści zwrotek'],['Arrival: speechless enemy cards everywhere get -2.','Wejście: zatkane karty rywala w każdym miejscu dostają -2.'],['Verse nineteen is where people give up.','Przy dziewiętnastej ludzie się poddają.']],
    ['f9','choir',2,1,'u',['Sleeping Tenor','Śpiący tenor'],['Start of the last turn: +6.','Początek ostatniej tury: +6.'],['Do not wake him before the finale.','Nie budzić przed finałem.']],
    ['f10','choir',5,8,'l',['A Minute of Silence','Minuta ciszy'],['Arrival: closes this place. Nobody can play here any more.','Wejście: zamyka to miejsce. Nikt już nie może tu zagrać.'],['The first one in the history of the village.','Pierwsza w historii wsi.'],'eulalia'],

    ['t1','office',1,1,'c',['Red Stamp','Czerwona pieczątka'],['Arrival: a random enemy card here gets -2.','Wejście: losowa karta rywala tutaj dostaje -2.'],['REJECTED. It is very satisfying.','ODRZUCONO. Bardzo to przyjemne.']],
    ['t2','office',2,2,'u',['The Shredder','Niszczarka'],['+2 whenever a card is removed.','+2 za każdym razem, gdy jakaś karta zostaje usunięta.'],['Best-fed employee in the building.','Najlepiej odżywiony pracownik urzędu.']],
    ['t3','office',3,3,'u',['Missing Attachment','Brak załącznika'],['Arrival: removes the weakest enemy card here if it has 3 power or less.','Wejście: usuwa najsłabszą kartę rywala tutaj, jeśli ma siłę 3 lub mniej.'],['Form 12b. You brought 12a.','Druk 12b. Pan ma 12a.']],
    ['t4','office',2,3,'u',['Reorganisation','Reorganizacja'],['Arrival: removes your weakest other card here and gets +4.','Wejście: usuwa twoją najsłabszą inną kartę tutaj i dostaje +4.'],['We are a family. A smaller one.','Jesteśmy rodziną. Mniejszą.']],
    ['t5','office',2,2,'c',['Petty Cash','Drobna kasa'],['Arrival: next turn you get 1 extra egg.','Wejście: w następnej turze dostajesz 1 dodatkowe jajko.'],['Kept in a biscuit tin. Guarded by biscuits.','W puszce po ciastkach. Strzegą jej ciastka.']],
    ['t6','office',5,9,'c',['The Committee','Komisja'],none,['Formed to decide whether to form a committee.','Powołana, by ustalić, czy powołać komisję.']],
    ['t7','office',2,1,'r',['Scapegoat','Kozioł ofiarny'],['When removed: your cards in play get +2.','Gdy zostaje usunięty: twoje karty w grze dostają +2.'],['He has done this before. He gets hay.','Nie pierwszy raz. Dostaje za to siano.'],'bozena'],
    ['t8','office',4,5,'r',['Surprise Audit','Niespodziewana kontrola'],['Arrival: next turn the enemy gets 1 egg fewer.','Wejście: w następnej turze rywal dostaje 1 jajko mniej.'],['Announced only by the sudden smell of polish.','Zapowiada ją tylko zapach pasty do podłóg.']],
    ['t9','office',4,6,'u',['New House Numbers','Nowa numeracja domów'],['Arrival: every other card here, both sides, moves to another place.','Wejście: każda inna karta tutaj, po obu stronach, przenosi się w inne miejsce.'],['You now live next door to yourself.','Mieszkasz teraz obok siebie.']],
    ['t10','office',6,8,'l',['Decree Number One','Dekret numer jeden'],['Arrival: the strongest enemy card in every place gets -3.','Wejście: najsilniejsza karta rywala w każdym miejscu dostaje -3.'],['Decree Number Two cancels it. That is in the post.','Dekret numer dwa go odwołuje. Jest w drodze.'],'dusza'],
  ];
  const CARDS = {}, L = []; // L: every translatable field, [object, key, pair]
  const tr = (o, k, pair) => { L.push([o, k, pair]); o[k] = pair[0]; };
  rows.forEach(r => { const c = CARDS[r[0]] = { id: r[0], el: r[1], cost: r[2], power: r[3], rar: r[4], lock: r[8] || null }; tr(c, 'name', r[5]); tr(c, 'text', r[6]); tr(c, 'flavour', r[7]); });
  const rumour = CARDS.rumour = { id: 'rumour', el: 'fence', cost: 0, power: 1, rar: 't', token: true, lock: null };
  tr(rumour, 'name', ['Rumour', 'Plotka']); tr(rumour, 'text', ['Counts as Fence.', 'Liczy się jako Płot.']); tr(rumour, 'flavour', ['Not that I believe it.', 'Nie żebym w to wierzyła.']);
  // Shorter names for the small cards on the table
  const short = { s5: ['Secret Recipe', 'Tajny przepis'], s8: ['Guests', 'Goście'], s9: ['Good Cloth', 'Obrus'], s10: ['Pierogi', 'Pierogi'], r2: ['Advice', 'Rada'], r5: ['All Know', 'Cała wieś'], r6: ['The Truth', 'Prawda'], r7: ['As I Said', 'Mówiłam'], r9: ['Curtains', 'Zasłony'], r10: ['Chronicle', 'Kronika'], w5: ['Shortcut', 'Skrót'], w6: ['Signpost', 'Znak'], w10: ['The Stork', 'Bocian'], f4: ['The Look', 'Spojrzenie'], f6: ['My Seat', 'Miejsce'], f8: ['40 Verses', '40 zwrotek'], f10: ['Silence', 'Cisza'], t1: ['Red Stamp', 'Pieczątka'], t3: ['Missing Form', 'Załącznik'], t4: ['Reorg', 'Reorg.'], t8: ['Audit', 'Kontrola'], t9: ['Numbers', 'Numeracja'], t10: ['Decree', 'Dekret'], s1: ['Barszcz', 'Barszcz'], s2: ['Sourdough', 'Zakwas'], s6: ['Borrowed', 'Przepis'], s7: ['Horseradish', 'Chrzan'], w2: ['No Brakes', 'Rower'], w8: ['Tractor', 'Traktor'], w9: ['Parade', 'Korowód'], r3: ['Tall Hedge', 'Żywopłot'], r4: ['Gnome', 'Krasnal'], f5: ['Brass Band', 'Orkiestra'], t7: ['Scapegoat', 'Kozioł'] };
  for (const k in short) tr(CARDS[k], 'short', short[k]);
  const ALL = rows.map(r => r[0]);
  const RARITY = { c: { price: 40, n: ['Common', 'Zwykła'] }, u: { price: 90, n: ['Uncommon', 'Niezwykła'] }, r: { price: 180, n: ['Rare', 'Rzadka'] }, l: { price: 420, n: ['Legendary', 'Legendarna'] } };
  const named = (o, pair) => { tr(o, 'name', pair); return o; };
  for (const k in RARITY) named(RARITY[k], RARITY[k].n);
  for (const k in EL) { const p = EL[k]; EL[k] = {}; named(EL[k], p); }
  const both = o => { for (const k in o) { const x = o[k]; if (x.n) named(x, x.n); if (x.t) tr(x, 'text', x.t); } return o; };

  // Village events: two groups of yours in one place, at most two pairs per side
  // and place. Family Business and Village Wedding come on top.
  const PHEN = both({
    nameday: { pair: ['kitchen','fence'], n: ['Name-Day Party','Imieniny'], t: ['Your cards here get +1.','Twoje karty tutaj dostają +1.'] },
    picnic:  { pair: ['kitchen','road'], n: ['Roadside Picnic','Piknik przy drodze'], t: ['Draw a card. This place gets +1.','Dobierz kartę. To miejsce dostaje +1.'] },
    eve:     { pair: ['kitchen','choir'], n: ['Christmas Eve','Wigilia'], t: ['Even animals can talk: none of your cards are speechless. This place gets +2.','Nawet zwierzęta mówią: twoje karty odzyskują głos. To miejsce dostaje +2.'] },
    health:  { pair: ['kitchen','office'], n: ['Health Inspection','Sanepid'], t: ['The strongest enemy card here gets -3.','Najsilniejsza karta rywala tutaj dostaje -3.'] },
    chase:   { pair: ['fence','road'], n: ['Chased Off','Przegonieni'], t: ['The weakest enemy card here gets -1 and moves to the next place.','Najsłabsza karta rywala tutaj dostaje -1 i przenosi się do następnego miejsca.'] },
    shame:   { pair: ['fence','choir'], n: ['Public Shame','Wstyd na całą wieś'], t: ['Enemy cards here get -1.','Karty rywala tutaj dostają -1.'] },
    letter:  { pair: ['fence','office'], n: ['Anonymous Letter','Anonim'], t: ['This place gets +3.','To miejsce dostaje +3.'] },
    march:   { pair: ['road','choir'], n: ['Procession','Procesja'], t: ['The strongest enemy card here is left speechless.','Najsilniejszą kartę rywala tutaj zatyka.'] },
    works:   { pair: ['road','office'], n: ['Roadworks','Roboty drogowe'], t: ['Removes the weakest enemy card here if it has 2 power or less.','Usuwa najsłabszą kartę rywala tutaj, jeśli ma siłę 2 lub mniej.'] },
    speech:  { pair: ['choir','office'], n: ['Official Speeches','Uroczysta akademia'], t: ['One enemy card in every place gets -1.','Jedna karta rywala w każdym miejscu dostaje -1.'] },
    family:  { same: 3, n: ['Family Business','Rodzinny interes'], t: ['Three from the same group: this place gets +4.','Trzy z tej samej grupy: to miejsce dostaje +4.'] },
    wedding: { diff: 4, n: ['Village Wedding','Wesele'], t: ['Four different groups: this place gets +5.','Cztery różne grupy: to miejsce dostaje +5.'] },
  });
  const PLACES = both({
    stop:    { n: ['Bus Stop','Przystanek'], t: ['Fence and Road cards here have +1.','Karty Płotu i Drogi mają tutaj +1.'] },
    garden:  { n: ['Allotments','Działki'], t: ['End of turn: Kitchen cards here get +1.','Koniec tury: karty Kuchni tutaj dostają +1.'] },
    radio:   { n: ['Village Radio','Radiowęzeł'], t: ['Each event here happens twice.','Każde wydarzenie dzieje się tu dwa razy.'] },
    cross:   { n: ['Crossroads','Rozdroże'], t: ['End of turn: the newest card on each side moves to the next place.','Koniec tury: najnowsza karta każdej strony przenosi się do następnego miejsca.'] },
    hall:    { n: ['Fire Station Disco','Dyskoteka w remizie'], t: ['Too loud: nobody is left speechless here. Choir cards have -2.','Za głośno: nikogo tu nie zatyka. Karty Chóru mają -2.'] },
    tower:   { n: ['Water Tower','Wieża ciśnień'], t: ['Cards here that cost 4 or more have +2.','Karty za 4 lub więcej mają tutaj +2.'] },
    post:    { n: ['Post Office','Poczta'], t: ['The first time you play here, draw a card.','Gdy zagrasz tu pierwszy raz, dobierz kartę.'] },
    chapel:  { n: ['Roadside Chapel','Kapliczka'], t: ['Cards here have -1. Choir cards have +1 instead.','Karty mają tutaj -1. Karty Chóru mają za to +1.'] },
    culture: { n: ['Culture Centre','Dom Kultury'], t: ['Arrivals here happen twice.','Wejścia działają tu dwa razy.'] },
    pitch:   { n: ['Football Pitch','Boisko'], t: ['First side with four cards here gets +4.','Strona, która pierwsza ma tu cztery karty, dostaje +4.'] },
    shop:    { n: ['Tiny Shop','Mały sklepik'], t: ['Only two cards fit on each side.','Mieszczą się tylko dwie karty na stronę.'] },
    market:  { n: ['Saturday Market','Sobotni targ'], t: ['Win this place for 20 extra grosze.','Wygraj to miejsce, a dostaniesz 20 groszy więcej.'] },
  });
  const K = (id, el, skill, curio, prize, cover, deck, n, w, hi, win, lose) => { const k = { id, el, skill, curio, prize, cover, deck: deck.split(' ') }; tr(k, 'name', n); tr(k, 'what', w); tr(k, 'hi', hi); tr(k, 'win', win); tr(k, 'lose', lose); return k; };
  const KEEPERS = [
    K('jadzia','kitchen',.02,null,'s6',null,'s1 s2 s3 s4 s5 s7 r8 r4 r1 s8 w2 f5',['Auntie Jadzia','Ciocia Jadzia'],['Has fed everyone here at least twice. Today.','Każdego tu nakarmiła co najmniej dwa razy. Dzisiaj.'],['You look thin. We will fix that after.','Mizernie wyglądasz. Zaraz to naprawimy.'],['There, there. Have some cake.','No już, już. Zjedz ciasta.'],['Who taught you that? Not me. Good.','Kto cię tego nauczył? Nie ja. Dobrze.']),
    K('zenon','fence',.15,null,'r5','gossip','r1 r2 r3 r4 r8 r6 s1 s3 s4 f2 t5 t6',['Zenon Next Door','Zenon zza płotu'],['Knows what you had for lunch. And why.','Wie, co jadłeś na obiad. I dlaczego.'],['I was just passing. For the ninth time.','Tylko przechodzę. Dziewiąty raz.'],['I will tell everyone. Gently.','Powiem wszystkim. Delikatnie.'],['We shall say it was a draw.','Powiemy, że był remis.']),
    K('krysia','road',.25,null,'w9',null,'w1 w2 w3 w4 w5 w6 w7 w8 s1 s3 f3 t6',['Rysiek from the Bus','Rysiek z autobusu'],['Has never been late. The clocks are wrong.','Nigdy się nie spóźnił. To zegary źle chodzą.'],['Exact change only.','Tylko odliczone.'],['End of the line, love.','Pętla, kochany. Wysiadamy.'],['Hop on. You have earned the front seat.','Wsiadaj. Zasłużyłeś na przednie siedzenie.']),
    K('walenty','choir',.42,'fork','f7','notes','s7 f7 f3 f4 f5 f6 f8 f9 t2 r1 w4 r3',['Walenty the Organist','Organista Walenty'],['Plays everything slowly, including cards.','Wszystko gra powoli, karty też.'],['From the top. With feeling.','Od początku. Z uczuciem.'],['You came in half a bar early.','Wszedłeś pół taktu za wcześnie.'],['An unexpected key change.','Nieoczekiwana zmiana tonacji.']),
    K('bozena','office',.5,'lantern','t7',null,'t1 t2 f4 t7 t5 t6 t8 t9 r1 r6 w3 s5',['Mrs Bożena, Window 3','Pani Bożena, okienko nr 3'],['Window 3 is closed. So are 1 and 2.','Okienko 3 nieczynne. 1 i 2 też.'],['Take a number. Not that one.','Proszę wziąć numerek. Nie ten.'],['Come back on Thursday.','Proszę przyjść w czwartek.'],['Fine. Approved. Do not tell Window 2.','Dobrze. Zatwierdzone. Okienku 2 ani słowa.']),
    K('gawron','fence',.62,'phone','r10','fences','f2 r10 r7 r8 t2 w1 w3 w4 w6 w8 s3 f5',['The Gawron Sisters','Siostry Gawron'],['One saw it. The other saw it better.','Jedna to widziała. Druga widziała lepiej.'],['We were not looking. / We were.','Nie patrzyłyśmy. / Patrzyłyśmy.'],['Told you. / I told you first.','Mówiłam. / Ja mówiłam pierwsza.'],['Nobody must hear of this. / Too late.','Nikt nie może się dowiedzieć. / Za późno.']),
    K('eulalia','choir',.72,'whistle','f10',null,'s2 s6 s9 s1 w9 f10 f4 f5 f7 t2 r9 t1',['Miss Eulalia','Panna Eulalia'],['Taught the whole village to read, and regrets it.','Nauczyła całą wieś czytać i żałuje.'],['Sit. Straight. Straighter.','Siadaj. Prosto. Prościej.'],['Write it out a hundred times.','Przepiszesz sto razy.'],['A pass. Do not let it go to your head.','Dostateczny. Tylko nie popadaj w pychę.']),
    K('dusza','office',.78,'hen','t10','stamps','t4 t3 s8 t5 t6 w3 s1 t10 r5 r9 r3 t2',['Inspector Dusza','Inspektor Dusza'],['Audits at night, because surprises work better.','Kontroluje nocą, bo wtedy lepiej wychodzi.'],['Do not get up. I have a list.','Proszę nie wstawać. Mam listę.'],['It is all in the report.','Wszystko jest w protokole.'],['I appear to have lost my own form.','Zdaje się, że zgubiłem własny druk.']),
    K('warsaw','road',.88,'bell','w10',null,'w1 w4 w3 r9 w9 w8 w7 s2 w10 f5 s4 f3',['The Man from Warsaw','Pan z Warszawy'],['Came for a weekend eleven years ago.','Przyjechał na weekend jedenaście lat temu.'],['Is there signal here? No? Good.','Jest tu zasięg? Nie? Świetnie.'],['In Warsaw this takes four minutes.','W Warszawie to trwa cztery minuty.'],['I may have to stay another week.','Chyba zostanę jeszcze tydzień.']),
    K('onufry','kitchen',1,'lantern','s10','sun','s1 s6 s9 r1 r5 f4 s10 f1 f10 t3 t10 t5',['Onufry, the Village Head','Sołtys Onufry'],['Thirty years in charge. Has a stamp for every occasion.','Trzydzieści lat rządów. Ma pieczątkę na każdą okazję.'],['The village is quiet. Keep it that way.','We wsi cisza. I tak ma zostać.'],['As agreed at the last meeting. I was there.','Tak ustalono na zebraniu. Byłem na nim.'],['Well then, Village Head. The goat is yours too.','No to brawo, sołtysie. Koza też jest twoja.']),
  ];
  const CURIOS = both({
    whistle: { n: ['Clay Rooster Whistle','Gliniany kogucik'], t: ['Your opening hand has 1 extra card.','Zaczynasz z 1 dodatkową kartą na ręce.'] },
    glass:   { n: ['Reading Glasses','Okulary do czytania'], t: ['Your first event each game also gives its place +2.','Twoje pierwsze wydarzenie w grze daje też temu miejscu +2.'] },
    shoe:    { n: ['Lucky Horseshoe','Podkowa'], t: ['If you are losing two places when the last turn starts, your cards in play get +1.','Jeśli na początku ostatniej tury przegrywasz w dwóch miejscach, twoje karty w grze dostają +1.'] },
    phone:   { n: ['Party-Line Telephone','Stary telefon'], t: ['You start with a Rumour in a random place.','Zaczynasz z Plotką w losowym miejscu.'] },
    bell:    { n: ['Bicycle Bell','Dzwonek od roweru'], t: ['The first time each of your cards moves, it gets +1.','Gdy twoja karta przenosi się pierwszy raz, dostaje +1.'] },
    fork:    { n: ['Tuning Fork','Kamerton'], t: ['Your first Choir card each game gets +2.','Twoja pierwsza karta Chóru w grze dostaje +2.'] },
    hen:     { n: ['Extra Hen','Dodatkowa kura'], t: ['You get 1 extra egg on turn 2.','W turze 2 dostajesz 1 dodatkowe jajko.'] },
    pig:     { n: ['Piggy Bank','Świnka skarbonka'], t: ['25% more grosze from wins.','O 25% więcej groszy za wygrane.'] },
    lantern: { n: ['Porch Lantern','Latarnia z ganku'], t: ['You get 1 extra egg on the last turn.','W ostatniej turze dostajesz 1 dodatkowe jajko.'] },
    map:     { n: ['Hand-Drawn Map','Odręczna mapa'], t: ['You see all three places from the start.','Od początku widzisz wszystkie trzy miejsca.'] },
  });
  const F = (id, stat, n, curio, t) => { const f = { id, stat, n, curio }; tr(f, 'text', t); return f; };
  const FEATS = [
    F('win1','wins',1,'whistle',['Win a game','Wygraj grę']), F('phen6','phenFound',6,'glass',['Discover 6 events','Odkryj 6 wydarzeń']), F('phen12','phenFound',12,'shoe',['Discover all 12 events','Odkryj wszystkie 12 wydarzeń']),
    F('rumour','bestRumours',5,'phone',['Have 5 Rumours in play at the end of a game','Miej 5 Plotek w grze na jej koniec']), F('move6','bestMoves',6,'bell',['Move your cards 6 times in one game','Przenieś swoje karty 6 razy w jednej grze']),
    F('hush','bestFreeze',4,'fork',['Leave 4 enemy cards speechless in one game','Zatkaj 4 karty rywala w jednej grze']), F('kill','bestKills',3,'hen',['Remove 3 cards in one game','Usuń 3 karty w jednej grze']), F('sell10','sold',10,'pig',['Sell 10 cards at the market','Sprzedaj 10 kart na targu']),
    F('stake4','bigWins',1,'lantern',['Win a game with the wager at 4','Wygraj grę przy stawce 4']), F('keep5','keepers',5,'map',['Beat 5 neighbours','Pokonaj 5 sąsiadów']),
  ];
  const COVERS = both({
    plain: { n: ['Rooster','Kogut'], price: 0 }, stripe: { n: ['Folk skirt','Pasiak'], price: 150 }, dots: { n: ['Poppies','Maki'], price: 150 }, checks: { n: ['Kitchen oilcloth','Cerata'], price: 250 },
    gossip: { n: ['Zenon\'s windows','Okna Zenona'], from: 'zenon' }, notes: { n: ['Walenty\'s score','Nuty Walentego'], from: 'walenty' }, fences: { n: ['Sisters\' fence','Płot sióstr'], from: 'gawron' }, stamps: { n: ['Received','Wpłynęło'], from: 'dusza' }, sun: { n: ['Village Head','Sołtys'], from: 'onufry' },
  });
  const FINISH = [['Plain','Zwykłe'],['Two-tone','Dwubarwne'],['Gilt','Złocone'],['Rainbow','Tęczowe']].map((n, i) => named({ need: [0, 2, 3, 4][i] }, n));
  const BUNDLES = both({
    penny: { price: 130, num: 3, odds: { c: .70, u: .23, r: .07 }, n: ['Small basket','Mały koszyk'], t: ['Three cards from any group.','Trzy karty z dowolnej grupy.'] },
    front: { price: 200, num: 4, odds: { c: .60, u: .28, r: .12 }, pick: true, n: ['Chosen basket','Koszyk na życzenie'], t: ['Four cards from the group you pick.','Cztery karty z wybranej grupy.'] },
    gilt:  { price: 380, num: 4, odds: { c: .35, u: .45, r: .17, l: .03 }, sure: 'r', n: ['Holiday basket','Świąteczny kosz'], t: ['Four cards, at least one rare.','Cztery karty, w tym co najmniej jedna rzadka.'] },
  });
  const STARTER = ['s1','s3','s4','r1','r4','r8','w2','w3','f2','f5','t1','t6'], STARTER_EXTRA = ['t5','f3','w1'];
  const play = k => (n, pl) => pl ? `Zagraj karty: ${EL[k].name} (${n})` : `Play ${n} ${EL[k].name} cards`;
  const E = (k, n, each, f) => ({ k, n, pay: x => each * x, text: x => f(x, TB.lang === 'pl') });
  const ERRANDS = [
    E('win', [2,3], 30, (n, pl) => pl ? `Wygraj gry (${n})` : `Win ${n} games`), E('phen', [6,10], 8, (n, pl) => pl ? `Wywołaj wydarzenia (${n})` : `Cause ${n} events`),
    ...Object.keys(EL).map(k => E(k, [6,10], 7, play(k))), E('big', [2,3], 30, (n, pl) => pl ? `Wygraj miejsca z siłą 20 lub więcej (${n})` : `Win ${n} places with 20 power or more`),
    E('move', [5,9], 8, (n, pl) => pl ? `Przenieś swoje karty (${n} razy)` : `Move your cards ${n} times`), E('freeze', [3,6], 12, (n, pl) => pl ? `Zatkaj karty rywala (${n})` : `Leave ${n} enemy cards speechless`), E('dog', [2,3], 25, (n, pl) => pl ? `Zakończ grę z Ogórkiem u siebie (${n} razy)` : `End ${n} games with Pickle on your side`),
  ];
  const GOSSIP = [ // what the two neighbours on the home page are saying
    [['Did you hear?', 'Słyszałaś?'], ['No! Tell me!', 'Nie! Mów!']], [['He bought margarine.', 'Kupił margarynę.'], ['For guests?!', 'Dla gości?!']], [['The hen is back.', 'Kura wróciła.'], ['With whom?', 'Z kim?']],
    [['She used a recipe.', 'Z przepisu robiła.'], ['From a book?!', 'Z książki?!']], [['Eleven pierogi.', 'Jedenaście pierogów.'], ['And then cake?', 'A potem ciasto?']], [['The gnome moved.', 'Krasnal się ruszył.'], ['Again?', 'Znowu?']], [['I said nothing.', 'Nic nie mówiłam.'], ['Say it again.', 'Powtórz.']],
  ];
  const RIVALS = [['Cousin Wiesiek','Kuzyn Wiesiek'],['The Honey Man','Pan od miodu'],['A Very Old Altar Boy','Bardzo stary ministrant'],['The Beekeeper\'s Ex','Była pszczelarza'],['Two Lost Cyclists','Dwoje zgubionych rowerzystów'],['Mushroom King Edzio','Król grzybów Edzio'],['The Substitute Postwoman','Listonoszka na zastępstwie'],['Someone\'s Son-in-Law','Czyjś zięć'],['The Wedding Singer','Wodzirej'],['A Goose','Gęś']].map(n => named({}, n));

  const TB = root.TB = root.TB || {};
  TB.lang = 'en'; TB.tr = tr;
  TB.t = (en, pl) => TB.lang === 'pl' ? pl : en;
  // Polish counts: 1 jajko, 2 jajka, 5 jajek
  TB.num = (n, one, few, many) => `${n} ${n === 1 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
  TB.setLang = l => { TB.lang = l; const i = l === 'pl' ? 1 : 0; L.forEach(([o, k, p]) => { o[k] = p[i]; }); };
  Object.assign(TB, { EL, CARDS, ALL, RARITY, PHEN, PLACES, KEEPERS, CURIOS, FEATS, COVERS, FINISH, BUNDLES, STARTER, STARTER_EXTRA, ERRANDS, RIVALS, GOSSIP, L10N: L });
  if (typeof module !== 'undefined') module.exports = TB;
})(typeof window !== 'undefined' ? window : globalThis);
