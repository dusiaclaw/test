// Placeholder art as folk paper cut-outs: each shape is a coloured paper glued on
// a slightly larger black one, with white snips. Colours are CSS variables, so the
// two looks recolour the same drawing. If art/manifest.js lists a picture for an
// id, that is used instead (Settings > Pictures).
(function (root) {
  const TB = root.TB, n1 = v => Math.round(v * 10) / 10;
  const P = (c, s) => `<g class="bk">${s}</g><g class="a${c}">${s}</g>`, F = (c, s) => `<g class="a${c}">${s}</g>`;
  const L = (d, w = 2, c = 'k') => `<path d="${d}" class="s${c}" stroke-width="${w}"/>`;
  const p = d => `<path d="${d}"/>`, c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`, b = (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`, e = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const T = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
  const mir = (s, x = 50) => s + `<g transform="translate(${2 * x} 0) scale(-1 1)">${s}</g>`; // fold the paper, cut once
  const ring = (n, f, o = 0) => Array.from({ length: n }, (_, i) => f(o + i * 2 * Math.PI / n, i)).join('');
  const polar = (x, y, r, a) => [n1(x + r * Math.cos(a)), n1(y + r * Math.sin(a))];
  const flower = (x, y, r, a = 2, m = 3, n = 8) => P(a, ring(n, t => c(...polar(x, y, r * .62, t), n1(r * .36)))) + F(m, c(x, y, r * .5)) + F('k', c(x, y, r * .2)) + F('w', ring(n, t => c(...polar(x, y, r * .68, t), n1(r * .1))));
  const leaf = (x, y, s, r, col = 'g') => T(x, y, s, P(col, p('M0 0Q9 -9 0 -26Q-9 -9 0 0Z')) + F('w', p('M0 -5L2 -12L0 -19L-2 -12Z')), r);
  const sprig = (x, y, s = 1, a = 2, m = 3) => T(x, y, s, leaf(0, 4, .8, -58) + leaf(0, 4, .8, 58) + leaf(0, 6, .7, -100) + leaf(0, 6, .7, 100) + flower(0, -4, 10, a, m));
  const dots = (x0, y, x1, n, r = 1.4, col = 'w') => F(col, Array.from({ length: n }, (_, i) => c(n1(x0 + (x1 - x0) * i / (n - 1)), y, r)).join(''));
  const zig = (y, col, h = 6) => P(col, p(`M-5 110V${y}` + Array.from({ length: 11 }, (_, i) => `L${i * 10 + 5} ${y - (i % 2 ? 0 : h)}`).join('') + 'V110Z'));
  const smile = L('M-4 3Q0 7 4 3', 1.5) + F('k', c(-4.5, -1.5, 1.3) + c(4.500, -1.5, 1.3)), flat = L('M-4 4.500H4', 1.5) + F('k', c(-4.500, -1.500, 1.300) + c(4.500, -1.500, 1.300)), cross = L('M-7 -5L-2 -3M7 -5L2 -3M-4 5Q0 2 4 5', 1.500) + F('k', c(-4.500, -.5, 1.300) + c(4.500, -.5, 1.300)), shut = L('M-7 -1Q-4.500 1.500 -2 -1M2 -1Q4.500 1.500 7 -1', 1.500), sing = shut + F('k', e(0, 5, 2.600, 3.500));
  // One villager. h: scarf bun hat cap bald curls; m: moustache
  const man = (x, y, s, { coat = 2, h = 'scarf', hc = 2, skin = 's', f = smile, m, apron, r = 0 } = {}) => T(x, y, s, P(coat, p('M-19 34Q-19 10 -8 8H8Q19 10 19 34Z')) + (apron ? F(apron, p('M-8 14H8L11 34H-11Z')) + dots(-7, 29, 7, 4, 1.200, 'k') : dots(0, 16, 0.1, 2, 0) + F('w', c(0, 17, 1.300) + c(0, 23, 1.300) + c(0, 29, 1.300)))
    + (h === 'scarf' ? P(hc, p('M0 -17C-16 -17 -15 4 -12 10L-3 11L-6 18L0 13L6 18L3 11L12 10C15 4 16 -17 0 -17Z')) : h === 'bun' ? P(hc, c(0, -17, 5.500) + p('M-12 2C-14 -18 14 -18 12 2Z')) : h === 'curls' ? P(hc, ring(9, t => c(...polar(0, -4, 9.500, t), 5))) : '') + P(skin, e(0, 0, 9.500, 10.500)) + (h === 'scarf' ? F(hc, p('M-10 -5Q0 -13 10 -5Q8 -15 0 -15T-10 -5Z')) : '')
    + (h === 'hat' ? P(hc, p('M-15 -6H15Q13 -9 9 -9L7 -18H-7L-9 -9Q-13 -9 -15 -6Z')) : h === 'cap' ? P(hc, p('M-11 -5Q-11 -16 0 -16T11 -7L17 -5Z')) : h === 'bun' ? F(hc, p('M-10 -3Q-8 -13 0 -12T10 -3Q8 -13 0 -14T-10 -3Z')) : h === 'bald' ? F('w', p('M-10 -2Q-13 -7 -9 -8ZM10 -2Q13 -7 9 -8Z')) : '') + f + (m ? P(m, p('M0 2Q-4 -1 -9 5Q-3 5 0 3.500Q3 5 9 5Q4 -1 0 2Z')) : ''), r);
  const hen = (x, y, s, col = 'w', r = 0) => T(x, y, s, L('M-3 14V22M4 14V22', 2.400, 2) + P(col, p('M-22 -8C-14 -6 -10 -4 -4 -4C2 -4 4 -12 8 -18C14 -20 18 -14 16 -8C20 6 12 16 0 16C-12 16 -20 6 -22 -8Z')) + P(2, p('M7 -17Q5 -25 10 -22Q12 -27 14 -21Q19 -22 16 -15Z')) + F(1, p('M16 -11L23 -9L16 -6Z')) + F('k', c(12, -12, 1.500)) + F(2, p('M-12 0Q-4 -4 4 2Q-2 10 -10 6Z')) + F('w', p('M-8 1L0 2L-6 5Z')), r);
  const cat = (x, y, s, col = 'k') => T(x, y, s, `<g class="glow">${p('M-9 16C-13 2 -8 -4 -7 -8L-8 -19L-2 -14H4L9 -19L9 -8C11 -2 14 6 10 16Z')}</g>` + F(col, p('M-9 16C-13 2 -8 -4 -7 -8L-8 -19L-2 -14H4L9 -19L9 -8C11 -2 14 6 10 16Z')) + L('M9 13C22 14 18 0 24 -4', 4, col) + F(1, e(-2.500, -8, 1.800, 2.400) + e(4.500, -8, 1.800, 2.400)) + F('w', p('M1 -4l-2 -1.500h4z')));
  // Pickle: a small scruffy village mutt, one ear up, a black patch, a green collar
  const dogG = (f = 0) => L('M-24 2Q-36 -6 -31 -17', 5.500) + L('M-24 2Q-35 -6 -31 -16', 2.800, 'w') + P('w', p('M-25 0Q-26 -10 -12 -10H6L16 -4V20H9V9H-13V20H-21V8Q-25 6 -25 0Z')) + F('k', p('M-20 -7Q-6 -13 -2 -2Q-10 6 -20 1Z')) + P('w', p('M4 -22Q6 -30 16 -29Q26 -28 27 -19L34 -15Q36 -9 29 -8L20 -6Q6 -4 4 -14Z')) + P('k', p('M8 -27L3 -42L17 -30Z')) + F('k', p('M23 -29Q35 -33 34 -20Q28 -20 24 -25Z') + e(16, -20, 5, 5.500) + e(33, -14, 3, 2.300)) + F('w', c(17, -21, 2)) + F('k', c(17.500, -21, 1.100)) + F('k', c(25, -21, 1.500)) + P('g', p('M5 -9L20 -7L19 -2L6 -4Z')) + F(1, c(14, 0, 2.600)) + (f ? P(2, p('M24 -7q1 8 5 6q3 -3 0 -8z')) : '');
  const pot = (x, y, s, col = 2) => T(x, y, s, P('k', b(-31, -8, 62, 7, 3)) + P(col, p('M-25 -14H25V12Q24 22 12 22H-12Q-24 22 -25 12Z')) + mir(leaf(9, 8, .55, 70, 'w'), 0) + flower(0, 3, 9, 'w', 1) + P(3, e(0, -14, 26, 5)));
  const steam = (x, y, s = 1) => T(x, y, s, L('M-12 0q6 -7 0 -14t0 -14M0 -2q6 -7 0 -14t0 -14M12 0q6 -7 0 -14t0 -14', 3, 'w'));
  const jar = (x, y, s, col = 2) => T(x, y, s, P('w', p('M-12 -14H12Q16 -10 16 -4V20Q16 24 12 24H-12Q-16 24 -16 20V-4Q-16 -10 -12 -14Z')) + F(col, p('M-13 0H13V20H-13Z')) + P(1, b(-13, -21, 26, 7, 2)));
  const pier = (x, y, s, r = 0, col = 'w') => T(x, y, s, P(col, p('M-15 5A15 13 0 0 1 15 5Q0 11 -15 5Z')) + L('M-12 4.500l2 -3M-7 6.500l1 -4M0 7.500v-4M7 6.500l-1 -4M12 4.500l-2 -3', 1.300), r);
  const house = (x, y, s, w = 'w', r = 2, lit = 1) => T(x, y, s, P(w, b(-16, -10, 32, 24)) + P(r, p('M-21 -9L0 -28L21 -9Z')) + F('k', b(-11, -5, 9, 9) + b(4, -1, 8, 15)) + F(lit, b(-10, -4, 7, 7)) + F('w', c(0, -17, 2.500)));
  const fence = (y, col = 'w', n = 7) => P(col, Array.from({ length: n }, (_, i) => p(`M${3 + i * 100 / n} 110V${y + 6}L${3 + i * 100 / n + 5} ${y}L${3 + i * 100 / n + 10} ${y + 6}V110Z`)).join('')) + P(col, b(-5, y + 14, 110, 5));
  const bubble = (x, y, s, inner = '', col = 'w') => T(x, y, s, P(col, p('M-19 -13H19Q23 -13 23 -9V7Q23 11 19 11H-4L-12 20L-11 11H-19Q-23 11 -23 7V-9Q-23 -13 -19 -13Z')) + inner);
  const wheel = (x, y, r) => P('k', c(x, y, r)) + F('w', c(x, y, r * .62)) + F(2, c(x, y, r * .3));
  const road = (y = 70) => F('k', b(-5, y, 110, 45)) + F('w', [2, 27, 52, 77].map(x => b(x, y + 12, 14, 3)).join(''));
  const sun = (x, y, r, col = 1) => P(col, p(ring(14, (t, i) => { const a = polar(x, y, r * 1.550, t), q = polar(x, y, r, t - .22), w = polar(x, y, r, t + .22); return `M${q}L${a}L${w}Z`; })) + c(x, y, r));
  const paper = (x, y, s, inner = '', r = 0, col = 'w') => T(x, y, s, P(col, b(-17, -22, 34, 44, 1)) + L('M-11 -14H11M-11 -8H11M-11 -2H6', 1.800) + inner, r);
  const stamp = (x, y, s, r = 0) => T(x, y, s, P(2, p('M-6 -26Q0 -34 6 -26Q9 -18 4 -10V-2H14V8H-14V-2H-4V-10Q-9 -18 -6 -26Z')) + F('w', c(0, -23, 2.500)) + F('k', b(-16, 9, 32, 4)), r);
  const note = (x, y, s, col = 'k', r = 0) => T(x, y, s, F(col, e(-5, 9, 5, 4) + b(-2, -14, 2.800, 23) + p('M-2 -14Q9 -12 8 -1Q5 -7 -2 -7Z')), r);
  const bell = (x, y, s, col = 1, r = 0) => T(x, y, s, F('k', c(0, 22, 5)) + P(col, p('M0 -26Q5 -26 5 -21Q17 -17 17 2Q17 12 23 18H-23Q-17 12 -17 2Q-17 -17 -5 -21Q-5 -26 0 -26Z')) + F(2, b(-18, 8, 36, 4)) + dots(-13, 10, 13, 6) + flower(0, -5, 7, 2, 'w'), r);
  const bike = (x, y, s, r = 0) => T(x, y, s, wheel(-19, 12, 12) + wheel(19, 12, 12) + L('M-19 12L-8 -8H12L19 12M-8 -8L2 12L12 -8M-19 12H2M-11 -14L-8 -8M12 -8L10 -17H18M-15 -14H-6', 3.400, 2), r);
  const candle = (x, y) => P('w', b(x - 4, y, 8, 24)) + P(1, p(`M${x} ${y - 14}Q${x + 6} ${y - 5} ${x} ${y - 2}Q${x - 6} ${y - 5} ${x} ${y - 14}Z`));
  const desk = y => P(2, b(-5, y, 110, 40)) + dots(6, y + 7, 94, 12);
  const chapel = (x, y, s) => T(x, y, s, P('w', b(-14, -14, 28, 34)) + P(2, p('M-19 -13L0 -36L19 -13Z')) + P(1, b(-7, -6, 14, 26, 7)) + flower(0, 4, 6, 2, 'w') + L('M0 -36V-46M-4 -42H4', 2.500));

  const S = {
    s1: () => steam(50, 38) + pot(50, 60, 1.250, 2) + zig(92, 'g'),
    s2: () => jar(50, 56, 1.500, 3) + P(3, e(50, 28, 25, 9) + c(34, 22, 6) + c(50, 17, 8) + c(66, 22, 6)) + T(50, 62, 1.200, smile),
    s3: () => P('w', e(50, 72, 42, 14)) + P(2, e(50, 70, 30, 8)) + [38, 50, 62].map((x, i) => pier(x, 64 - i % 2 * 9, .9)).join('') + T(74, 34, 1, P('w', p('M-4 0L-34 20Q-40 28 -30 30Q-22 28 -22 18L4 6Z')) + P('s', p('M-2 -4H28V12H-2Z')), -8),
    s4: () => sun(50, 28, 13) + T(50, 66, 1, P('w', p('M-36 -8H36Q32 24 12 24H-12Q-32 24 -36 -8Z')) + mir(leaf(8, 10, .6, 70, 'g'), 0) + flower(0, 7, 8, 2, 1) + P(1, e(0, -8, 36, 7)) + F(2, c(-14, -8, 3) + c(6, -10, 3) + c(18, -7, 2.500)) + F('g', c(-4, -6, 2) + c(12, -5, 2))),
    s5: () => T(50, 50, 1.250, P('w', p('M-30 -20Q-15 -27 0 -20Q15 -27 30 -20V22Q15 15 0 22Q-15 15 -30 22Z')) + L('M0 -20V22M-24 -12Q-14 -16 -6 -12M-24 -5Q-14 -9 -6 -5', 2) + P(1, b(8, -10, 15, 13, 2)) + L('M11 -10v-4a4.500 4.500 0 0 1 9 0v4', 2.600) + F('k', c(15.500, -5, 2) + b(14.500, -4, 2, 5)), -5) + mir(sprig(14, 90, .7)),
    s6: () => man(30, 58, 1.100, { h: 'bun', hc: 1, coat: 'g', f: flat }) + man(74, 66, .95, { h: 'cap', hc: 2, coat: 3 }) + paper(56, 36, .62, '', 14) + L('M66 60Q60 54 58 48', 3),
    s7: () => T(50, 52, 1.200, P('w', p('M-6 -14Q8 -20 12 -8Q14 16 2 38Q-2 40 -3 36Q-12 12 -10 -4Z')) + L('M-6 0L4 -3M-5 9L7 6M-2 18L6 16', 1.800) + leaf(0, -14, 1, -30) + leaf(3, -14, 1.150, 4) + leaf(7, -13, 1, 36) + T(1, 0, .8, cross), 16) + mir(F(3, p('M16 52Q22 62 16 66Q10 62 16 52Z') + p('M10 72Q15 80 10 83Q5 80 10 72Z'))),
    s8: () => [[22, 54, 'scarf', 2, 1], [78, 54, 'cap', 'g', 2], [38, 46, 'hat', 'k', 3], [62, 47, 'curls', 1, 'g'], [50, 62, 'bun', 'w', 2]].map(a => man(a[0], a[1], .8, { h: a[2], hc: a[3], coat: a[4] })).join('') + zig(92, 2),
    s9: () => P('w', p('M4 46H96L90 92' + Array.from({ length: 8 }, (_, i) => `Q${84 - i * 10} ${100} ${80 - i * 10} 92`).join('') + 'Z')) + F(2, Array.from({ length: 9 }, (_, i) => c(14 + i * 9, 86, 1.800)).join('')) + mir(leaf(56, 72, .8, 74)) + flower(50, 70, 11, 2, 1) + pot(50, 30, .62) + jar(20, 34, .5, 2) + jar(80, 34, .5, 'g'),
    s10: () => ring(16, t => F(2, p(`M50 48L${polar(50, 48, 80, t)}L${polar(50, 48, 80, t + .2)}Z`))) + [[14, 84], [38, 86], [62, 86], [86, 84], [26, 69], [50, 70], [74, 69], [38, 53], [62, 53], [50, 38], [50, 22]].map((a, i) => pier(a[0], a[1], .95, i % 3 * 6 - 6)).join('') + T(62, 10, .9, L('M0 8V-6', 2) + F(2, p('M0 -6L10 -2L0 2Z'))),

    r1: () => fence(68) + man(28, 48, 1, { h: 'scarf', hc: 2, coat: 1, f: sing }) + man(74, 48, 1, { h: 'scarf', hc: 'g', coat: 2 }) + bubble(54, 18, .8, F('k', c(-9, -1, 2.500) + c(0, -1, 2.500) + c(9, -1, 2.500))),
    r2: () => man(50, 48, 1.250, { h: 'cap', hc: 'g', coat: 2, m: 'k' }) + fence(74) + L('M72 60L84 38', 6, 's') + T(86, 30, 1, P('s', p('M-4 6V-8Q0 -12 3 -8V6Z'))),
    r3: () => P('g', p('M2 96V34Q8 22 18 30Q26 12 38 24Q50 8 62 24Q74 12 82 30Q92 22 98 34V96Z')) + [[20, 46], [44, 40], [70, 44], [30, 66], [58, 62], [82, 66], [16, 84], [46, 84], [72, 84]].map((a, i) => i % 2 ? leaf(a[0], a[1], .6, 40, 3) : flower(a[0], a[1], 7, 2, 1)).join('') + F('w', e(52, 52, 5, 3) + e(66, 52, 5, 3)) + F('k', c(53, 52, 2) + c(67, 52, 2)),
    r4: () => T(50, 60, 1.300, P(2, p('M-17 30Q-19 6 0 4Q19 6 17 30Z')) + P('s', c(0, -2, 10)) + P('w', p('M-10 0Q-12 20 0 24Q12 20 10 0Q5 6 0 5T-10 0Z')) + P(1, p('M-12 -6Q-6 -34 6 -38Q8 -20 12 -6Q0 -11 -12 -6Z')) + F('k', c(-4, -4, 1.500) + c(4, -4, 1.500)) + P('s', c(0, 0, 3))) + mir(sprig(12, 90, .7, 1, 2)),
    r5: () => [[18, 30], [50, 20], [82, 30], [28, 58], [72, 58]].map((a, i) => house(a[0], a[1] + 10, .75, i % 2 ? 1 : 'w', i % 2 ? 'g' : 2)).join('') + [[34, 14], [66, 12], [50, 46], [10, 50], [90, 50]].map(a => bubble(a[0], a[1], .4)).join('') + fence(82, 2),
    r6: () => sun(50, 40, 20) + T(50, 40, 1.500, flat) + zig(76, 2, 8) + mir(F('w', p('M20 78l5 10h-10z') + p('M34 84l4 8h-8z'))),
    r7: () => man(50, 60, 1.150, { h: 'scarf', hc: 2, coat: 'g', f: sing }) + bubble(22, 28, .62, L('M-14 -4H14M-14 3H6', 2.400)) + bubble(50, 18, .75, L('M-14 -4H14M-14 3H10', 2.400), 1) + bubble(80, 28, .9, L('M-14 -4H14M-14 3H14', 2.400), 3),
    r8: () => fence(64) + cat(50, 44, 1.450) + P(1, c(84, 18, 9)) + mir(leaf(14, 62, .8, 20)),
    r9: () => P('k', b(18, 12, 64, 72, 2)) + F(1, b(22, 16, 56, 64)) + mir(P('w', p('M20 14H49Q48 50 44 82H20Z')) + L('M28 16Q30 50 27 80M37 16Q38 50 35 80', 1.800) + flower(33, 48, 7, 2, 3)) + F('k', c(50, 44, 2.500)) + P(2, b(12, 84, 76, 7)),
    r10: () => T(50, 54, 1, P(2, b(-36, -34, 72, 72, 3)) + P(1, b(-28, -26, 56, 56, 2)) + mir(leaf(8, 4, 1, 72), 0) + mir(leaf(0, -8, .8, 24), 0) + flower(0, 3, 15, 2, 'w', 10) + F('k', b(-36, -22, 7, 8) + b(-36, 16, 7, 8))) + mir(sprig(9, 94, .6)),

    w1: () => road(74) + T(50, 60, 1.150, P(2, p('M-34 12V-4L-24 -6L-16 -20H8L16 -4L32 0V12Z')) + F('w', p('M-20 -7L-14 -17H-5V-7ZM-2 -17H6L12 -6H-2Z')) + wheel(-20, 13, 7) + wheel(20, 13, 7)) + hen(44, 26, .6),
    w2: () => F('g', p('M-5 50Q40 40 105 96V110H-5Z')) + bike(44, 46, 1.050, 24) + man(48, 24, .62, { h: 'hat', hc: 'k', coat: 1, f: sing, r: 20 }) + P(3, e(88, 90, 20, 6)),
    w3: () => hen(52, 44, 1.550, 'w', -8) + F('w', b(4, 38, 14, 3) + b(0, 50, 12, 3) + b(6, 62, 12, 3)) + zig(88, 'g'),
    w4: () => L('M50 96V40', 6) + T(50, 34, 1, P(1, p('M-32 -14H22L36 0L22 14H-32Z')) + F('k', p('M-22 -4H8V-10L20 0L8 10V4H-22Z'))) + mir(P(2, p('M6 96L15 66H19L28 96Z')) + F('w', b(12, 78, 10, 5))),
    w5: () => F(1, b(0, 40, 100, 70)) + F('g', p('M36 110Q70 70 48 40H56Q84 70 66 110Z')) + mir(Array.from({ length: 4 }, (_, i) => T(8 + i * 8, 80 - i * 8, .8, L('M0 16V-10', 2) + F(2, e(0, -12, 3, 7)))).join('')) + T(80, 32, .8, P('k', p('M-18 12V-4Q-18 -12 -6 -12H12L16 -18L20 -10V0L14 4V12H9V4H-10V12Z')) + F('w', p('M12 -14L8 -22L14 -17ZM18 -14L24 -20L20 -12Z') + c(16, -8, 1.300))),
    w6: () => L('M50 98V16', 6) + T(50, 26, 1, P('w', p('M-28 -8H18L28 0L18 8H-28Z')), -10) + T(50, 48, 1, P(1, p('M28 -8H-18L-28 0L-18 8H28Z')), 12) + T(50, 68, .85, P(2, p('M-28 -8H18L28 0L18 8H-28Z')), 6) + L('M34 28L58 24M40 45L64 50M38 66L60 69', 2.400) + mir(sprig(16, 94, .6)),
    w7: () => road(76) + P(1, b(8, 30, 84, 48, 7)) + F('k', b(14, 37, 16, 15) + b(34, 37, 16, 15) + b(54, 37, 16, 15) + b(75, 37, 13, 28)) + F('s', c(22, 46, 5) + c(42, 46, 5) + c(62, 46, 5)) + P(2, b(8, 58, 64, 7)) + dots(12, 61.500, 68, 11) + wheel(28, 80, 9) + wheel(68, 80, 9),
    w8: () => T(48, 54, 1.150, P(2, p('M-30 6V-6H-6V-26H14V-6H34V12H-30Z')) + F('w', b(-2, -22, 12, 13)) + L('M26 -6V-22', 4) + F('w', c(27, -28, 3) + c(32, -35, 4.500)) + wheel(-16, 14, 15) + wheel(26, 18, 9)) + zig(94, 'g', 4),
    w9: () => ring(18, t => leaf(...polar(50, 40, 21, t), .75, t * 57.300 + 115, 1)) + [0, 1, 2, 3, 4, 5].map(i => flower(...polar(50, 40, 22, i * Math.PI / 3), 7, i % 2 ? 2 : 3, 'w')).join('') + mir(L('M42 60Q30 76 24 94', 5, 2)) + road(88),
    w10: () => sun(78, 20, 9) + T(46, 50, 1.250, L('M0 22V44M8 22V32L14 30', 3, 2) + P('w', p('M-20 0Q-12 -14 6 -10L10 -30Q14 -38 22 -34Q22 -30 18 -28L18 0Q14 22 -2 22Q-16 18 -20 0Z')) + F('k', p('M-24 4Q-14 -4 6 2Q-4 18 -18 16Z') + c(17, -33, 1.200)) + P(2, p('M21 -34L42 -28L21 -30Z'))) + F('g', p('M-5 100Q50 84 105 100V110H-5Z')),

    f1: () => man(50, 58, 1.500, { h: 'bun', hc: 'w', coat: 2, f: L('M-8 -5L-2 -3M8 -5L2 -3', 1.500) + F('k', c(-4.500, -1, 1.300) + c(4.500, -1, 1.300)) + F('k', c(0, 5.500, 1.800)) }) + T(50, 70, 1, P('s', p('M-3 14V-8Q0 -12 3 -8V14Z'))) + mir(L('M12 24L20 30M8 40H18', 3, 'w')),
    f2: () => man(46, 60, 1.250, { h: 'curls', hc: 1, coat: 2, f: sing }) + note(76, 30, 1.200, 'w', 24) + note(88, 52, .9, 'k', -30) + note(16, 34, 1, 'k', 160),
    f3: () => P('w', b(16, 8, 68, 70, 2)) + F(3, b(21, 13, 28, 60) + b(52, 13, 27, 60)) + L('M50 40L34 20M50 40L70 16M50 40L74 52M50 40L30 62M50 40L56 72M50 40L24 40', 2) + note(50, 44, 1.700, 2) + zig(90, 2),
    f4: () => P('w', e(50, 48, 42, 24)) + P(1, c(50, 46, 17)) + F('k', c(50, 46, 9)) + F('w', c(54, 41, 3)) + P(2, p('M4 40Q26 10 96 28Q54 30 4 40Z')) + L('M20 72l-5 8M36 76l-3 9M64 76l3 9M80 72l5 8', 3),
    f5: () => T(50, 46, 1.150, P(1, p('M-34 -20Q-16 -14 -6 -6H18V6H-6Q-16 14 -34 20Z')) + F('k', b(0, -14, 4, 9) + b(8, -14, 4, 9)) + P(1, c(24, 0, 8)) + F('w', p('M-30 -14Q-26 0 -30 14Q-22 6 -22 0T-30 -14Z')), -12) + T(50, 82, 1, P(2, b(-20, -8, 40, 20)) + L('M-20 -8L-10 12L0 -8L10 12L20 -8', 2, 'w')) + note(84, 20, .9, 'k', 12),
    f6: () => P(2, p('M14 96V34Q14 22 26 22H74Q86 22 86 34V96H76V72H24V96Z')) + P(1, b(22, 60, 56, 13, 4)) + P(3, e(50, 59, 22, 6)) + flower(50, 40, 10, 'w', 1) + mir(leaf(38, 42, .7, -80)),
    f7: () => bell(50, 46, 1.550, 1) + mir(L('M10 30Q4 44 10 58M2 24Q-6 44 2 64', 3, 'w')),
    f8: () => T(50, 50, 1, P('w', p('M-20 -40H28Q20 -34 20 -26V34Q20 42 12 42H-28Q-20 38 -20 30Z')) + Array.from({ length: 9 }, (_, i) => L(`M-13 ${-31 + i * 7.500}H${i % 3 ? 13 : 8}`, 2)).join('')) + note(86, 34, 1, 2) + note(12, 60, 1, 2),
    f9: () => man(50, 56, 1.450, { h: 'bald', coat: 'k', f: shut + F('k', e(0, 5, 2, 1.500)), m: 'w' }) + T(78, 26, .8, L('M0 0h9l-9 10h9M14 -16h13l-13 14h13', 3.500, 'w')) + P(2, b(-5, 90, 110, 20)),
    f10: () => F('k', b(0, 0, 100, 100)) + candle(50, 46) + F(1, ring(16, t => c(...polar(50, 40, 30, t), 1.300))) + mir(leaf(44, 78, 1, -74, 3) + leaf(30, 84, .8, -84, 3)) + flower(50, 80, 10, 'w', 3),

    t1: () => paper(52, 56, 1.350, '', 6) + T(54, 66, 1, `<g class="s2" stroke-width="4"><circle r="16"/></g>` + L('M-9 0L-2 7L10 -7', 4, 2), -14) + stamp(30, 34, .95, -18),
    t2: () => P('k', b(16, 34, 68, 24, 4)) + F(2, c(74, 42, 3)) + F('g', c(66, 42, 3)) + paper(48, 22, .75) + F('k', b(16, 34, 68, 8)) + P('w', [24, 32, 40, 48, 56, 64, 72].map((x, i) => p(`M${x} 58q3 9 0 17t0 ${12 + i % 3 * 4}h4q-3 -9 0 -16t0 -${13 + i % 3 * 4}z`)).join('')),
    t3: () => paper(50, 52, 1.500, L('M4 12L14 22M14 12L4 22', 3.500, 2), -4) + `<g class="s2" stroke-width="3.500" stroke-dasharray="6 5"><rect x="60" y="8" width="28" height="22"/></g>` + L('M46 6V24Q46 30 41 30T36 24V10', 3.500),
    t4: () => P('w', b(38, 8, 24, 16, 2)) + L('M50 24V38M20 38H80M20 38V50M50 38V50M80 38V50', 3) + P(2, b(8, 50, 24, 16, 2)) + P('w', b(38, 50, 24, 16, 2)) + P(3, b(68, 50, 24, 16, 2)) + L('M10 52L30 64M30 52L10 64', 4) + T(50, 84, 1, F('k', p('M-20 -4H6V-10L20 0L6 10V4H-20Z'))),
    t5: () => P(2, b(18, 42, 64, 42, 4)) + P(1, p('M14 42Q50 20 86 42Z')) + flower(50, 63, 12, 'w', 1) + mir(leaf(36, 64, .8, -76)) + P(1, c(24, 24, 7) + c(78, 20, 7) + c(62, 12, 6)) + F('k', c(24, 24, 2) + c(78, 20, 2) + c(62, 12, 2)),
    t6: () => [22, 41, 60, 79].map((x, i) => man(x, 46, .82, { h: ['bald', 'bun', 'hat', 'cap'][i], hc: ['w', 1, 'k', 'g'][i], coat: ['k', 3, 1, 'k'][i], f: [flat, shut, cross, flat][i], m: i === 2 ? 'w' : 0 })).join('') + desk(72) + F('w', b(14, 65, 13, 6) + b(43, 65, 13, 6) + b(72, 65, 13, 6)),
    t7: () => T(50, 54, 1.200, P('w', p('M-15 -14Q-16 -26 0 -26T15 -14Q13 14 5 24H-5Q-13 14 -15 -14Z')) + P(1, p('M-10 -24Q-26 -40 -30 -20Q-22 -30 -13 -16ZM10 -24Q26 -40 30 -20Q22 -30 13 -16Z')) + P(3, p('M-14 -14L-32 -8L-14 -4ZM14 -14L32 -8L14 -4Z')) + F('k', b(-9, -11, 6, 3.500) + b(3, -11, 6, 3.500) + e(0, 12, 5, 3)) + P('w', p('M-4 24L0 38L4 24Z')) + L('M-3 18Q0 20 3 18', 1.500)) + F('g', p('M66 74q16 -6 26 4q-14 4 -26 -4z')),
    t8: () => man(50, 56, 1.350, { h: 'hat', hc: 'k', coat: 'k', f: flat }) + T(68, 62, 1, `<g class="sk" stroke-width="9"><circle r="15"/></g><g class="s1" stroke-width="4"><circle r="15"/></g>` + L('M10 12L24 28', 7) + F('w', c(0, 0, 11)) + F('k', c(0, 0, 5))),
    t9: () => house(26, 40, .95) + house(74, 36, .95, 1, 'g') + house(50, 74, 1, 3, 2) + [[26, 14, 7], [80, 8, 2], [50, 45, 9]].map(a => T(a[0], a[1], 1, P('w', c(0, 0, 8)) + `<text y="4" text-anchor="middle" class="ak" font-size="11" font-weight="700" font-family="sans-serif">${a[2]}</text>`)).join('') + L('M42 24Q52 14 62 22M34 60Q24 66 26 76M76 58Q82 68 74 78', 3),
    t10: () => ring(12, t => F(1, p(`M50 50L${polar(50, 50, 80, t)}L${polar(50, 50, 80, t + .26)}Z`))) + T(50, 48, 1.200, P('w', p('M-26 -32H26Q20 -24 24 -16V26Q20 32 26 36H-26Q-20 28 -24 20V-20Q-20 -26 -26 -32Z')) + L('M-14 -20H14M-16 -11H16M-16 -4H16M-16 3H8', 2.400)) + mir(P(2, p('M46 74L38 98L46 93L52 98L54 76Z'))) + flower(50, 72, 14, 2, 1, 12),
    rumour: () => bubble(50, 46, 1.500, T(0, -1, 1.050, smile)) + mir(sprig(16, 90, .7)),
  };

  const sky = F(3, b(-5, -5, 170, 100)), grass = F('g', p('M-5 66Q40 56 80 64T165 60V95H-5Z')), tuft = F('k', Array.from({ length: 9 }, (_, i) => p(`M${8 + i * 18} 90l-3 -9l4 6l1 -9l2 9l4 -6l-3 9z`)).join(''));
  const PL = {
    stop: () => sky + grass + P(1, b(44, 26, 64, 46)) + F('k', b(50, 34, 52, 38)) + P(2, p('M38 26H114L108 18H44Z')) + P('w', b(56, 58, 40, 5)) + L('M126 76V26', 4) + P(1, c(126, 22, 10)) + F('k', b(120, 18, 12, 7)) + tuft,
    garden: () => sky + sun(134, 20, 9) + F('k', b(-5, 60, 170, 40)) + [14, 40, 66, 92, 118, 144].map((x, i) => T(x, 66, .9, leaf(0, 0, 1, -26) + leaf(0, 0, 1, 26) + (i % 2 ? P('g', ring(6, t => c(...polar(0, -8, 5, t), 5))) + F('w', c(0, -8, 3)) : flower(0, -18, 9, 2, 1)))).join('') + house(26, 44, .8, 'w', 2),
    radio: () => sky + grass + L('M80 82V10', 5) + [0, 1, 2, 3].map(i => T(80, 24, 1, P(i % 2 ? 1 : 'w', p('M4 -4L24 -13V13L4 4Z')), i * 90 + 45)).join('') + `<g class="sk" stroke-width="3">${[22, 34, 46].map(r => `<path d="M${80 - r} ${24 - r * .5}A${r} ${r} 0 0 0 ${80 - r} ${24 + r * .5}M${80 + r} ${24 - r * .5}A${r} ${r} 0 0 1 ${80 + r} ${24 + r * .5}"/>`).join('')}</g>` + tuft,
    cross: () => F('g', b(-5, -5, 170, 100)) + F('k', p('M68 -5H92V34H165V58H92V95H68V58H-5V34H68Z')) + L('M80 -5V95M-5 46H165', 2.400, 'w') + sprig(26, 22, 1, 2, 1) + sprig(134, 22, 1, 1, 2) + sprig(26, 82, .9, 1, 2) + sprig(134, 82, .9, 2, 1),
    hall: () => F('k', b(-5, -5, 170, 100)) + P(2, b(34, 28, 92, 62)) + P('w', p('M28 28L80 4L132 28Z')) + P(1, b(46, 46, 28, 44) + b(86, 46, 28, 44)) + L('M60 46V90M100 46V90', 2) + F(3, c(80, 18, 7)) + F(1, ring(10, t => c(...polar(80, 18, 11, t), 1.200))) + [10, 22, 138, 150].map((x, i) => F(1 + i % 3, p(`M${x} -5L${x - 8} 95H${x + 8}Z`))).join(''),
    tower: () => sky + grass + P('w', p('M66 84L70 42H90L94 84Z')) + P(2, b(54, 14, 52, 30, 6)) + P('k', p('M50 15Q80 -8 110 15Z')) + dots(60, 29, 100, 9, 2) + L('M72 56H88M71 68H89', 2) + tuft,
    post: () => sky + grass + P(1, b(38, 24, 84, 56)) + P(2, p('M30 25L46 8H114L130 25Z')) + F('k', b(48, 34, 18, 16) + b(94, 34, 18, 16) + b(72, 46, 16, 34)) + T(80, 34, 1, P('w', b(-13, -8, 26, 16)) + L('M-13 -8L0 3L13 -8', 2)) + tuft,
    chapel: () => sky + grass + chapel(80, 62, 1.150) + mir(sprig(48, 80, 1), 80) + mir(L('M22 84V30', 4) + P('g', e(22, 28, 13, 22)), 80),
    culture: () => F('k', b(-5, -5, 170, 100)) + P('w', b(28, 26, 104, 64)) + P(2, p('M20 27L80 2L140 27Z')) + mir(F('k', b(36, 32, 7, 58) + b(52, 32, 7, 58)), 80) + P(1, b(66, 44, 28, 46, 14)) + F(2, p('M70 58q10 -6 20 0q-2 14 -10 16q-8 -2 -10 -16z')) + T(80, 62, .9, smile),
    pitch: () => sky + F('g', b(-5, 40, 170, 60)) + L('M-5 46H165M80 46V95', 2.400, 'w') + P('w', p('M14 78V46H18V50H46V46H50V78H46V54H18V78Z')) + T(112, 62, 1, P('w', c(0, 0, 13)) + F('k', p('M0 -6L6 -2L4 5H-4L-6 -2ZM0 -13l4 3h-8zM12 -4l-2 6l-3 -4zM-12 -4l2 6l3 -4zM6 11l-3 -4h5zM-6 11l3 -4h-5z'))) + cat(144, 34, .45),
    shop: () => sky + grass + P('w', b(52, 26, 56, 58)) + F('k', b(58, 46, 20, 18) + b(86, 46, 15, 38)) + F(1, b(60, 48, 16, 14)) + [0, 1, 2, 3, 4, 5].map(i => P(i % 2 ? 'w' : 2, p(`M${48 + i * 11} 24h11v12q-5.500 7 -11 0z`))).join('') + mir(sprig(28, 82, 1), 80),
    market: () => sky + grass + [[8, 2], [60, 1], [112, 'g']].map(([x, k]) => P('w', b(x, 54, 40, 34)) + P(k, p(`M${x - 5} 54L${x + 3} 32H${x + 37}L${x + 45} 54Z`)) + F('w', p(`M${x + 10} 32h7l-1 22h-10zM${x + 25} 32h7l5 22h-10z`)) + F(2, c(x + 9, 58, 4) + c(x + 18, 57, 4)) + F('g', c(x + 27, 58, 4)) + F(1, c(x + 34, 58, 4))).join('') + sun(80, 16, 7),
  };

  const bust = o => man(50, 48, 1.850, { ...o, y: 0 });
  const KP = {
    jadzia: () => mir(sprig(12, 22, .9)) + bust({ h: 'scarf', hc: 2, coat: 'g', apron: 'w' }) + F(2, c(40, 52, 3) + c(60, 52, 3)),
    zenon: () => bust({ h: 'cap', hc: 'g', coat: 1, m: 'k', f: F('w', e(-4.500, -1.500, 3.200, 2.600) + e(4.500, -1.500, 3.200, 2.600)) + F('k', c(-3.200, -1.500, 1.500) + c(5.800, -1.500, 1.500)) }) + fence(80),
    krysia: () => bust({ h: 'curls', hc: 2, coat: 1, f: smile }) + P(1, p('M30 34Q50 14 70 34L72 38H28Z')) + F('k', b(28, 35, 44, 4)) + P('k', e(50, 98, 26, 7)) + mir(F('w', b(2, 24, 14, 3) + b(0, 34, 10, 3))),
    walenty: () => note(14, 26, 1.300, 'w') + note(86, 22, 1.200, 'k') + bust({ h: 'bald', coat: 'k', f: shut + L('M-3 5H3', 1.500) }) + P('w', p('M42 66L50 72L58 66V78L50 72L42 78Z')),
    bozena: () => P('k', b(8, 6, 84, 90, 4)) + F(3, b(13, 11, 74, 85)) + bust({ h: 'bun', hc: 1, coat: 2, f: flat }) + `<g class="sk" stroke-width="2.200"><circle cx="41.500" cy="45" r="6"/><circle cx="58.500" cy="45" r="6"/><path d="M47.500 45h5"/></g>` + T(78, 24, 1, P('w', c(0, 0, 9)) + `<text y="5" text-anchor="middle" class="ak" font-size="14" font-weight="700" font-family="sans-serif">3</text>`),
    gawron: () => man(30, 44, 1.250, { h: 'scarf', hc: 'k', coat: 2, f: flat }) + man(70, 44, 1.250, { h: 'scarf', hc: 'k', coat: 1, f: sing }) + fence(80) + T(50, 14, .8, F('k', p('M-14 4Q-6 -8 6 -4L16 -2L8 2Q2 12 -14 4Z'))),
    eulalia: () => bust({ h: 'bun', hc: 'w', coat: 'k', f: cross }) + flower(50, 70, 6, 2, 1) + L('M84 92L70 40', 4, 1) + note(16, 30, 1.200, 'k'),
    dusza: () => F('k', b(0, 0, 100, 100)) + P(1, p('M80 8A13 13 0 1 0 92 24A10 10 0 0 1 80 8Z')) + F('w', c(14, 18, 1.500) + c(28, 10, 1.200) + c(10, 44, 1.300) + c(90, 54, 1.300)) + bust({ h: 'hat', hc: 2, coat: 2, f: flat }) + paper(84, 80, .55, '', 8),
    warsaw: () => F(3, b(0, 0, 100, 60)) + F('k', [4, 18, 74, 88].map((x, i) => b(x, 24 + i % 2 * 12, 11, 40)).join('')) + bust({ h: 'curls', hc: 'k', coat: 2, f: L('M-4 4H4', 1.500) }) + F('k', b(33, 40, 15, 9, 3) + b(52, 40, 15, 9, 3) + b(46, 42, 8, 2.500)) + T(80, 84, .8, P('k', b(-7, -13, 14, 26, 3)) + F('w', b(-5, -10, 10, 18))),
    onufry: () => sun(50, 40, 34) + bust({ h: 'hat', hc: 'k', coat: 'k', m: 'w', f: smile }) + P(2, p('M24 66L70 104L80 104L30 62Z')) + stamp(84, 86, .7, 10),
    rival: () => mir(sprig(14, 88, .9)) + bust({ h: 'cap', hc: 2, coat: 'g', f: flat }),
  };
  const CU = {
    whistle: () => T(50, 54, 1.300, P(2, p('M-24 -4C-26 -18 -14 -22 -12 -10C-4 -2 2 -8 4 -20C10 -28 18 -20 15 -12C18 6 10 18 0 18H-10C-22 16 -24 6 -24 -4Z')) + P('w', p('M4 -20Q2 -30 8 -26Q11 -31 13 -25Q18 -26 15 -18Z')) + F(1, p('M15 -15L25 -13L15 -9Z')) + F('k', c(10, -16, 1.600) + c(-4, 6, 3)) + flower(-13, 4, 6, 'w', 1)),
    glass: () => `<g class="sk" stroke-width="6"><circle cx="30" cy="52" r="17"/><circle cx="70" cy="52" r="17"/><path d="M47 48Q50 44 53 48M13 48L6 34M87 48L94 34"/></g>` + F('w', c(30, 52, 14) + c(70, 52, 14)) + L('M24 46l6 -5M64 46l6 -5', 3, 3),
    shoe: () => `<g class="sk" stroke-width="21"><path d="M32 22V52A18 18 0 0 0 68 52V22"/></g><g class="s2" stroke-width="15"><path d="M32 22V52A18 18 0 0 0 68 52V22"/></g>` + F('w', c(32, 28, 2.200) + c(32, 42, 2.200) + c(38, 62, 2.200) + c(50, 70, 2.200) + c(62, 62, 2.200) + c(68, 42, 2.200) + c(68, 28, 2.200)),
    phone: () => P('k', p('M22 84L32 48H68L78 84Z')) + P('w', c(50, 66, 13)) + F('k', ring(8, t => c(...polar(50, 66, 8.500, t), 1.800))) + P(2, p('M10 44Q10 24 50 24T90 44H70Q68 36 50 36T30 44Z')),
    bell: () => P('w', p('M18 60A32 32 0 0 1 82 60Z')) + P(2, b(14, 60, 72, 8, 3)) + flower(50, 46, 10, 2, 1) + F('k', b(46, 68, 8, 16)) + L('M82 56L94 42', 5),
    fork: () => L('M36 12V44Q36 56 50 56T64 44V12M50 56V92', 11) + L('M36 12V44Q36 56 50 56T64 44V12M50 56V92', 6, 'w') + mir(L('M22 18Q16 28 22 38', 3)),
    hen: () => hen(48, 44, 1.500) + P('w', e(78, 80, 9, 11)) + P(2, p('M14 78H64L58 94H20Z')),
    pig: () => T(50, 52, 1.250, P('p', p('M-28 0Q-28 -20 0 -20Q20 -20 24 -8L31 -6V6L24 9Q20 16 16 17V25H7V19H-10V25H-19V16Q-28 10 -28 0Z')) + F('k', b(-8, -18, 14, 3) + c(17, -5, 1.800) + c(28, -2, 1) + c(28, 2, 1)) + P('p', p('M8 -18L14 -28L18 -15Z')) + flower(-8, 1, 8, 2, 'w')) + P(1, c(48, 14, 7)),
    lantern: () => L('M36 28Q50 6 64 28', 4) + P('k', p('M30 28H70L74 38H26Z')) + P(1, b(32, 38, 36, 38)) + P('w', p('M50 44Q60 56 56 66T44 66Q40 56 50 44Z')) + P('k', b(26, 76, 48, 9, 2)),
    map: () => T(50, 50, 1.200, P('w', p('M-34 -22L-12 -28L12 -22L34 -28V22L12 28L-12 22L-34 28Z')) + L('M-12 -28V22M12 -22V28', 1.600) + L('M-28 14Q-10 -6 4 6T26 -14', 2.600, 2) + P(2, p('M26 -14Q19 -24 26 -27Q33 -24 26 -14Z')) + F('g', c(-22, -8, 4) + c(2, 16, 4)), -4),
  };
  const vsym = s => s + `<g transform="translate(0 140) scale(1 -1)">${s}</g>`;
  const COV = {
    plain: () => mir(leaf(44, 120, 1.300, -70) + leaf(42, 110, 1, -40) + sprig(18, 24, .8)) + T(50, 66, 1.500, P(2, p('M-26 -14C-34 -30 -18 -34 -14 -20C-8 -8 0 -8 4 -22C10 -32 22 -28 18 -16C22 6 14 20 0 22C-16 22 -24 6 -26 -14Z')) + P(1, p('M4 -24Q0 -36 7 -32Q10 -39 13 -32Q20 -34 17 -24Z')) + F(1, p('M18 -20L29 -17L18 -13Z')) + F('k', c(12, -20, 2)) + F('w', p('M-16 -4Q-6 -10 4 0Q-4 12 -14 8Z')) + F('g', p('M-10 0L0 2L-9 6Z')) + L('M-4 22V33M6 21V33', 3.500, 1)),
    stripe: () => [2, 1, 'g', 'w', 3, 2, 1, 'g', 'w', 3].map((k, i) => F(k, b(i * 10, 0, 7, 140))).join('') + P('k', b(-5, 108, 110, 18)) + [10, 30, 50, 70, 90].map(x => flower(x, 117, 7, 2, 1)).join(''),
    dots: () => [[22, 24], [70, 30], [44, 62], [84, 78], [18, 92], [58, 112]].map((a, i) => flower(a[0], a[1], 15, 2, 'k', 6) + leaf(a[0] + 12, a[1] + 14, .7, 130)).join(''),
    checks: () => F('w', Array.from({ length: 35 }, (_, i) => (i + (i / 5 | 0) * 0) % 2 ? '' : b(i % 5 * 20, (i / 5 | 0) * 20, 20, 20)).join('')) + flower(50, 70, 20, 2, 1, 10),
    gossip: () => [[28, 28], [72, 28], [28, 70], [72, 70], [28, 112], [72, 112]].map((a, i) => P('w', b(a[0] - 15, a[1] - 15, 30, 30)) + F(i === 3 ? 1 : 'k', b(a[0] - 11, a[1] - 11, 22, 22)) + (i === 3 ? F('k', c(a[0], a[1] + 1, 6) + p(`M${a[0] - 10} ${a[1] + 11}q10 -10 20 0z`)) : L(`M${a[0]} ${a[1] - 11}v22M${a[0] - 11} ${a[1]}h22`, 2, 'w'))).join(''),
    notes: () => Array.from({ length: 5 }, (_, i) => L(`M-5 ${20 + i * 5}H105M-5 ${62 + i * 5}H105M-5 ${104 + i * 5}H105`, 1.200, 'w')).join('') + [[18, 28], [46, 24], [76, 32], [30, 68], [64, 74], [20, 114], [50, 108], [82, 112]].map((a, i) => note(a[0], a[1], 1.200, i % 3 ? 'w' : 1)).join(''),
    fences: () => [12, 56, 100].map((y, j) => P(j % 2 ? 1 : 'w', Array.from({ length: 6 }, (_, i) => p(`M${3 + i * 17} ${y + 34}V${y + 6}l5 -6l5 6V${y + 34}Z`)).join('')) + flower(26 + j * 24, y + 18, 9, 2, 3)).join(''),
    stamps: () => [[30, 28, -14], [72, 58, 10], [32, 90, 8], [72, 116, -12]].map(a => T(a[0], a[1], 1, `<g class="sw" stroke-width="3"><circle r="21"/><circle r="15"/></g>` + L('M-8 0L-2 6L9 -6', 4, 'w'), a[2])).join(''),
    sun: () => vsym(mir(sprig(20, 22, .9))) + sun(50, 70, 25) + T(50, 70, 2.300, smile),
  };

  // The title picture: two gossips over a mountain of pierogi, and Pickle hoping
  const hero = () => {
    const file = (root.ART_MANIFEST || {})['dog/pickle'], pic = file && TB.store.set.pictures === 'made';
    const home = (root.ART_MANIFEST || {})['hero/home']; if (home && TB.store.set.pictures === 'made') { // the picture's two bubbles are empty: fill them with today's gossip
      const g = TB.GOSSIP[Math.floor(Math.random() * TB.GOSSIP.length)];
      return `<div class="hero-pic"><img class="art hero-art" src="art/${home}" width="1100" height="1100" alt="Two neighbours gossiping over a pile of pierogi, with Pickle the dog"><span class="say1">${TB.t(...g[0])}</span><span class="say2">${TB.t(...g[1])}</span></div>`;
    }
    const dots3 = F('k', c(-9, -1, 2.6) + c(0, -1, 2.6) + c(9, -1, 2.6)), say = (x, y, s, flip, cls) => `<g class="${cls}">` + T(x, y, s, flip ? `<g transform="scale(-1 1)">${bubble(0, 0, 1)}</g>` + dots3 : bubble(0, 0, 1, dots3)) + '</g>';
    return `<svg viewBox="0 0 300 300" class="art hero-art" role="img" aria-label="Two neighbours gossiping over a pile of pierogi, with Pickle the dog">
    <g class="h-rays">${ring(20, t => F(2, p(`M150 150L${polar(150, 150, 142, t)}L${polar(150, 150, 142, t + .157)}Z`)))}${F(2, c(150, 150, 112))}${ring(20, t => F(1, c(...polar(150, 150, 122, t + .078), 5)))}</g>${F(1, c(150, 150, 96))}
    ${mir(house(104, 104, 1, 'w', 3), 150)}${chapel(150, 104, 1.05)}
    ${man(74, 160, 1.75, { h: 'scarf', hc: 2, coat: 'g', f: sing, r: 5 })}${man(226, 160, 1.75, { h: 'scarf', hc: 3, coat: 2, f: smile, r: -5 })}
    ${say(62, 92, 1.1, true, 'h-say1')}${say(238, 92, 1.1, false, 'h-say2')}
    ${mir(leaf(84, 268, 1.9, -66) + leaf(60, 250, 1.5, -36) + leaf(108, 280, 1.5, -86), 150)}
    ${P('w', e(150, 246, 84, 17))}${F(2, e(150, 244, 70, 11))}${[[96, 240], [128, 243], [160, 243], [112, 222], [144, 224], [128, 205]].map((q, i) => pier(q[0], q[1], 1.12, i % 3 * 5 - 5)).join('')}
    ${flower(150, 278, 17, 2, 1, 10)}${mir(flower(112, 274, 12, 3, 'w') + flower(82, 262, 10, 1, 2), 150)}
    <g class="h-dog">${pic ? `<image href="art/${file}" x="156" y="158" width="92" height="92"/>` : T(202, 220, 1.05, dogG(1))}</g></svg>`; };

  const cache = {}, LIST = { card: S, place: PL, keeper: KP, curio: CU, cover: COV, dog: { pickle: () => T(47, 60, 1.250, dogG(1)) } };
  const BOX = { card: '0 0 100 100', place: '0 0 160 90', keeper: '0 0 100 100', curio: '0 0 100 100', cover: '0 0 100 140', dog: '0 0 100 100' };
  function svg(kind, id) {
    const key = kind + id; if (cache[key]) return cache[key];
    const f = LIST[kind][id] || (kind === 'keeper' ? KP.rival : null); if (!f) return '';
    const bg = kind === 'dog' ? '' : kind === 'cover' ? F(2, b(0, 0, 100, 140)) : F(1, b(-2, -2, 170, 110));
    return (cache[key] = `<svg class="art" viewBox="${BOX[kind]}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${bg}${f()}</svg>`);
  }
  // Generated picture if we have one and the setting allows it; drawing otherwise.
  function art(kind, id) {
    const file = (root.ART_MANIFEST || {})[kind + '/' + id];
    if (file && TB.store && TB.store.set.pictures === 'made') return `<img class="art" src="art/${file}" alt="" loading="lazy" draggable="false">`;
    return svg(kind, id);
  }
  const ic = (d, x = '') => `<svg viewBox="-12 -12 24 24" class="el-i ${x}"><path d="${d}"/></svg>`;
  const ICON = {
    kitchen: ic('M-8 -2H8V5Q8 9 4 9H-4Q-8 9 -8 5ZM-11 -2H11M-4 -6V-9M0 -6V-10M4 -6V-9'),
    fence: ic('M-10 9V-5L-7.500 -9L-5 -5V9ZM-2.500 9V-5L0 -9L2.500 -5V9ZM5 9V-5L7.500 -9L10 -5V9ZM-11 2H11'),
    road: ic('M-10 5A4 4 0 1 0 -2 5A4 4 0 1 0 -10 5M2 5A4 4 0 1 0 10 5A4 4 0 1 0 2 5M-6 5L-3 -4H4L6 5M-3 -4L0 5L4 -4L3 -8H7', 'nofill'),
    choir: ic('M-4 6A3 2.500 0 1 1 -4 5.900M-1.500 6V-8L8 -10V3M8 3A3 2.500 0 1 1 8 2.900'),
    office: ic('M-3 -9Q0 -12 3 -9Q4 -4 2 -1V2H8V6H-8V2H-2V-1Q-4 -4 -3 -9ZM-9 10H9'),
  };
  // Eggs pay for cards. Laying a card cracks them.
  const egg = (state = '') => `<svg class="mt ${state}" viewBox="0 0 24 30" aria-hidden="true"><g class="whole"><path class="sh" d="M12 2C18 2 22 12 22 18A10 10 0 0 1 2 18C2 12 6 2 12 2Z"/><path class="dc" d="M2.500 16l3.200 -3l3.200 3l3.100 -3l3.100 3l3.200 -3l3.200 3v4l-3.200 3l-3.200 -3l-3.100 3l-3.100 -3l-3.200 3l-3.200 -3z"/></g><g class="broken"><path class="sh" d="M2 18l4 -4l3 4l3 -5l3 5l3 -4l4 4A10 10 0 0 1 2 18Z"/></g></svg>`;
  Object.assign(TB, { art, svg, ICON, eggSvg: egg, hero, ART: LIST });
  if (typeof module !== 'undefined') module.exports = LIST;
})(typeof window !== 'undefined' ? window : globalThis);
