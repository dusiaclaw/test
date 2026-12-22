// One canvas over everything: weather that hangs over each place, bursts,
// and a drawn moment for every phenomenon.
(function () {
  const TB = window.TB; let cv, cx, W, H, dpr, parts = [], shows = [], fronts = [], raf = 0, last = 0;
  const ink = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  let C = {}; const calm = () => TB.store.set.motion === 'calm';
  const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
  function colours() { C = { sun: ink('--fx-sun'), rain: ink('--fx-rain'), wind: ink('--fx-wind'), frost: ink('--fx-frost'), storm: ink('--fx-storm'), k: ink('--k'), ember: ink('--fx-ember'), red: ink('--red') }; }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
  function boot() { cv = document.getElementById('fx'); cx = cv.getContext('2d'); size(); colours(); addEventListener('resize', size); }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // fronts: [{rect, el, n}] : who is making weather, where, how much
  function weather(list) { fronts = calm() ? [] : list; wake(); }
  function drizzle(dt) {
    for (const f of fronts) {
      const r = f.rect, k = Math.min(1, f.n / 4); let rate = { rain: 16, frost: 7, wind: 2.2, sun: 3, storm: .35 }[f.el] * k;
      while (rate * dt > Math.random()) {
        rate -= 1 / dt;
        const x = rnd(r.left, r.right), y = rnd(r.top, r.bottom), b = { clip: r, el: f.el };
        if (f.el === 'rain') parts.push({ ...b, t: 'drop', x, y: r.top, vx: -30, vy: 380, life: r.height / 380, s: 7 });
        else if (f.el === 'frost') parts.push({ ...b, t: 'dot', x, y: r.top, vx: rnd(-12, 12), vy: rnd(24, 44), life: 3.500, s: rnd(1.200, 2.600), wob: 1 });
        else if (f.el === 'wind') parts.push({ ...b, t: 'streak', x: r.left - 10, y, vx: rnd(150, 260), vy: 0, life: .9, s: rnd(16, 34) });
        else if (f.el === 'sun') parts.push({ ...b, t: 'dot', x, y: r.bottom, vx: rnd(-6, 6), vy: -rnd(16, 34), life: 2.200, s: rnd(1, 2.400), wob: 1 });
        else parts.push({ ...b, t: 'flash', x: r.left, y: r.top, life: .16, s: 0 });
      }
    }
  }
  function burst(el, x, y, n = 16, pow = 1) {
    if (calm()) return; const c = C[el] || el;
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, 190) * pow; parts.push({ t: el === 'wind' ? 'streak' : el === 'frost' ? 'star' : 'chip', c, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * pow, g: el === 'wind' || el === 'frost' ? 0 : 260, life: rnd(.35, .8), s: rnd(2, 5), r: rnd(0, 6) }); }
    wake();
  }
  function sparks(x, y, n = 20) { if (calm()) return; for (let i = 0; i < n; i++) parts.push({ t: 'chip', c: Math.random() < .5 ? C.ember : C.sun, x: x + rnd(-14, 14), y, vx: rnd(-90, 90), vy: rnd(-230, -40), g: 340, life: rnd(.3, .8), s: rnd(1.500, 3.500), r: rnd(0, 6) }); wake(); }
  function confetti(n = 110) { if (calm()) return; for (let i = 0; i < n; i++) parts.push({ t: 'chip', c: [C.sun, C.rain, C.wind, C.frost, C.storm, C.ember][i % 6], x: rnd(0, W), y: rnd(-H * .5, 0), vx: rnd(-30, 30), vy: rnd(90, 230), g: 30, life: rnd(2, 4.500), s: rnd(4, 9), r: rnd(0, 6), vr: rnd(-7, 7) }); wake(); }
  function fly(from, to, n = 10, done) { // embers travelling to the purse
    if (calm()) { done && done(); return; }
    for (let i = 0; i < n; i++) shows.push({ t: 0, d: .55 + i * .05, f: (k) => { const q = k * k * (3 - 2 * k), x = from.x + (to.x - from.x) * q + Math.sin(k * Math.PI) * (i % 2 ? 40 : -40) * (i / n), y = from.y + (to.y - from.y) * q - Math.sin(k * Math.PI) * 60; cx.fillStyle = i % 2 ? C.ember : C.sun; cx.beginPath(); cx.arc(x, y, 5 - 2 * k, 0, TAU); cx.fill(); } });
    setTimeout(() => done && done(), 620); wake();
  }

  const bolt = (x0, y0, x1, y1, w, seed) => { cx.beginPath(); cx.moveTo(x0, y0); let s = seed; for (let i = 1; i < 8; i++) { s = (s * 16807) % 2147483647; const k = i / 8; cx.lineTo(x0 + (x1 - x0) * k + (s % 100 / 100 - .5) * 38, y0 + (y1 - y0) * k); } cx.lineTo(x1, y1); cx.lineWidth = w; cx.stroke(); };
  // r: place column, me: true if the bottom player caused it
  const PH = {
    rainbow(k, r, m) { const cxx = m.x, a = Math.min(1, k * 1.800), R = r.width * .52; cx.lineCap = 'butt'; ['#e8412c', '#f58a1f', '#f6c026', '#3fa66b', '#2c6fbb', '#7a4bb0'].forEach((c, i) => { cx.strokeStyle = c; cx.lineWidth = R * .075; cx.beginPath(); cx.arc(cxx, m.y + R * .4, R - i * R * .075, Math.PI, Math.PI + Math.PI * a); cx.stroke(); }); },
    breeze(k, r, m) { swirl(k, r, m, C.wind, C.sun); },
    thaw(k, r, m) { ring(k, m, r.width * .7, C.sun, 9); ring(Math.max(0, k - .15), m, r.width * .5, C.frost, 4); },
    heat(k, r, m) { cx.fillStyle = C.ember; cx.globalAlpha *= .28; cx.fillRect(r.left, r.top, r.width, r.height); cx.globalAlpha *= 3; cx.strokeStyle = C.sun; bolt(m.x, m.far, m.x + 10, m.y, 5, 7 + (k * 9 | 0) * 31); },
    squall(k, r, m) { cx.strokeStyle = C.rain; cx.lineWidth = 2.500; for (let i = 0; i < 26; i++) { const x = r.left + ((i * 53 + k * 520) % (r.width + 40)) - 20, y = r.top + (i * 97 + k * 160) % r.height; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 24, y + 7); cx.stroke(); } },
    snowfall(k, r) { cx.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const x = r.left + (i * 61) % r.width + Math.sin(k * 6 + i) * 6, y = r.top + ((i * 89) % r.height + k * 130) % r.height; cx.beginPath(); cx.arc(x, y, 1.500 + i % 4, 0, TAU); cx.fill(); } },
    burst(k, r) { cx.strokeStyle = C.rain; cx.lineWidth = 3; for (let i = 0; i < 44; i++) { const x = r.left + (i * 47) % r.width, y = r.top + ((i * 71) % r.height + k * 900) % r.height; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 3, y + 20); cx.stroke(); } if (k < .3) { cx.strokeStyle = C.sun; bolt(r.left + r.width * .5, r.top, r.left + r.width * .4, r.bottom, 4, 77); } },
    blizzard(k, r, m) { cx.strokeStyle = '#fff'; for (let i = 0; i < 34; i++) { cx.lineWidth = 1.500 + i % 3; const x = r.left + ((i * 53 + k * 700) % (r.width + 30)) - 15, y = r.top + (i * 97) % r.height + k * 40; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 14, y + 3); cx.stroke(); } ring(k, { x: m.x, y: m.far }, r.width * .5, C.frost, 6); },
    cyclone(k, r, m) { cx.strokeStyle = C.storm; cx.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = r.top + r.height * (.2 + i * .07), w = r.width * (.46 - i * .045); cx.beginPath(); cx.ellipse(m.x + Math.sin(k * 22 + i) * 9, y, w, 7, 0, k * 20 + i, k * 20 + i + 4.300); cx.stroke(); } },
    hail(k) { cx.fillStyle = '#fff'; cx.strokeStyle = C.k; cx.lineWidth = 1.500; for (let i = 0; i < 40; i++) { const x = (i * 131) % W, y = ((i * 89) % H + k * 1100) % H; cx.beginPath(); cx.arc(x, y, 3 + i % 4, 0, TAU); cx.fill(); cx.stroke(); } },
    spell(k, r, m) { for (let i = 0; i < 3; i++) ring(Math.max(0, k - i * .16), m, r.width * .62, C[m.el] || C.sun, 7); },
    perfect(k, r, m) { ['sun', 'rain', 'wind', 'frost', 'storm'].forEach((e, i) => { const a = k * 9 + i * TAU / 5, d = r.width * .5 * (1 - k * .75); cx.fillStyle = C[e]; cx.beginPath(); cx.arc(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d, 11, 0, TAU); cx.fill(); cx.strokeStyle = C.k; cx.lineWidth = 2; cx.stroke(); }); if (k > .6) { cx.strokeStyle = C.sun; bolt(m.x, 0, m.x, m.y, 7, 5 + (k * 20 | 0)); } },
  };
  function ring(k, m, R, c, w) { if (k <= 0) return; cx.strokeStyle = c; cx.lineWidth = w * (1 - k) + .5; cx.beginPath(); cx.arc(m.x, m.y, R * Math.sqrt(k), 0, TAU); cx.stroke(); }
  function swirl(k, r, m, c1, c2) { cx.lineWidth = 4; cx.lineCap = 'round'; for (let i = 0; i < 4; i++) { cx.strokeStyle = i % 2 ? c1 : c2; const y = m.y - 40 + i * 24, x = r.left - r.width * .3 + r.width * 1.300 * k; cx.beginPath(); cx.moveTo(x - 60, y); cx.lineTo(x, y); cx.arc(x, y - 9, 9, Math.PI / 2, -Math.PI, true); cx.stroke(); } }
  function phen(key, r, m, d) { if (calm()) return; shows.push({ t: 0, d, f: k => { cx.save(); if (key !== 'hail' && key !== 'perfect') { cx.beginPath(); cx.rect(r.left - 6, r.top - 6, r.width + 12, r.height + 12); cx.clip(); } cx.globalAlpha = Math.min(1, (1 - k) * 3, k * 8); PH[key](k, r, m); cx.restore(); } }); wake(); }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    if (fronts.length && !document.hidden) drizzle(dt);
    parts = parts.filter(p => (p.life -= dt) > 0 && parts.length < 1500);
    for (const p of parts) {
      p.x += p.vx * dt || 0; p.y += p.vy * dt || 0; if (p.g) p.vy += p.g * dt; if (p.wob) p.x += Math.sin(now / 400 + p.s * 9) * .3; if (p.vr) p.r += p.vr * dt;
      const c = p.clip; if (c && p.t !== 'flash' && (p.x < c.left || p.x > c.right || p.y < c.top || p.y > c.bottom)) continue;
      cx.globalAlpha = Math.min(1, p.life * 3) * (c ? .6 : 1); cx.fillStyle = cx.strokeStyle = p.c || C[p.el];
      if (p.t === 'dot') { cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, TAU); cx.fill(); }
      else if (p.t === 'drop') { cx.lineWidth = 1.600; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - .8, p.y + p.s); cx.stroke(); }
      else if (p.t === 'streak') { cx.lineWidth = 1.800; const s = p.clip ? p.s : p.s * 3; const q = Math.hypot(p.vx, p.vy) || 1; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx / q * s, p.y - p.vy / q * s); cx.stroke(); }
      else if (p.t === 'flash') { cx.globalAlpha = .16; cx.fillRect(c.left, c.top, c.width, c.height); }
      else if (p.t === 'star') { cx.lineWidth = 1.800; cx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + p.r; cx.moveTo(p.x - Math.cos(a) * p.s * 1.500, p.y - Math.sin(a) * p.s * 1.500); cx.lineTo(p.x + Math.cos(a) * p.s * 1.500, p.y + Math.sin(a) * p.s * 1.500); } cx.stroke(); }
      else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r + p.life * 4); cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .7); cx.restore(); }
    }
    cx.globalAlpha = 1;
    shows = shows.filter(s => (s.t += dt) < s.d); for (const s of shows) s.f(s.t / s.d);
    if (parts.length || shows.length || fronts.length) raf = requestAnimationFrame(frame); else { raf = 0; cx.clearRect(0, 0, W, H); }
  }
  TB.fx = { boot, colours, weather, burst, sparks, confetti, fly, phen, clear: () => { fronts = []; parts = []; } };
})();
