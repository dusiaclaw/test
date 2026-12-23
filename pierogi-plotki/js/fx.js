// One canvas over everything: small life around each place (steam, notes, paper),
// bursts, and a drawn moment for every village event.
(function () {
  const TB = window.TB; let cv, cx, W, H, dpr, parts = [], shows = [], fronts = [], raf = 0, last = 0;
  const ink = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  let C = {}; const calm = () => TB.store.set.motion === 'calm';
  const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
  function colours() { C = { kitchen: ink('--yel'), fence: ink('--fx-fence'), road: ink('--fx-road'), choir: ink('--fx-choir'), office: ink('--fx-office'), k: ink('--k'), w: ink('--w'), g: ink('--g'), ember: ink('--red'), red: ink('--red') }; }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
  function boot() { cv = document.getElementById('fx'); cx = cv.getContext('2d'); size(); colours(); addEventListener('resize', size); }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // fronts: [{rect, el, n}] : who is busy, where, how much
  function weather(list) { fronts = calm() ? [] : list; wake(); }
  function drizzle(dt) {
    for (const f of fronts) {
      const r = f.rect, k = Math.min(1, f.n / 4); let rate = { kitchen: 4, fence: 1.6, road: 2, choir: 1.4, office: 1.5 }[f.el] * k;
      while (rate * dt > Math.random()) {
        rate -= 1 / dt;
        const x = rnd(r.left, r.right), y = rnd(r.top, r.bottom), b = { clip: r, el: f.el };
        if (f.el === 'kitchen') parts.push({ ...b, c: C.w, t: 'dot', x, y: r.bottom, vx: rnd(-6, 6), vy: -rnd(18, 38), life: 2.2, s: rnd(1.5, 3.5), wob: 1 });
        else if (f.el === 'fence') parts.push({ ...b, t: 'say', x, y, vx: 0, vy: -10, life: 1.1, s: rnd(4, 6) });
        else if (f.el === 'road') parts.push({ ...b, t: 'streak', x: r.left - 10, y, vx: rnd(150, 260), vy: 0, life: .9, s: rnd(12, 26) });
        else if (f.el === 'choir') parts.push({ ...b, t: 'note', x, y: r.bottom, vx: rnd(-10, 10), vy: -rnd(26, 44), life: 2.4, s: rnd(3, 4.5), wob: 1 });
        else parts.push({ ...b, c: C.w, t: 'chip', x, y: r.top, vx: rnd(-10, 10), vy: rnd(30, 55), life: 2.6, s: rnd(5, 8), r: rnd(0, 6), wob: 1 });
      }
    }
  }
  function burst(el, x, y, n = 16, pow = 1) {
    if (calm()) return; const c = C[el] || el;
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, 190) * pow; parts.push({ t: el === 'road' ? 'streak' : el === 'choir' ? 'note' : 'chip', c, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * pow, g: el === 'road' || el === 'choir' ? 0 : 260, life: rnd(.35, .8), s: rnd(2, 5), r: rnd(0, 6) }); }
    wake();
  }
  function sparks(x, y, n = 20) { if (calm()) return; for (let i = 0; i < n; i++) parts.push({ t: 'chip', c: Math.random() < .5 ? C.w : C.kitchen, x: x + rnd(-14, 14), y, vx: rnd(-90, 90), vy: rnd(-230, -40), g: 340, life: rnd(.3, .8), s: rnd(1.500, 3.500), r: rnd(0, 6) }); wake(); }
  function confetti(n = 110) { if (calm()) return; for (let i = 0; i < n; i++) parts.push({ t: 'chip', c: [C.kitchen, C.fence, C.road, C.choir, C.office, C.ember][i % 6], x: rnd(0, W), y: rnd(-H * .5, 0), vx: rnd(-30, 30), vy: rnd(90, 230), g: 30, life: rnd(2, 4.500), s: rnd(4, 9), r: rnd(0, 6), vr: rnd(-7, 7) }); wake(); }
  function fly(from, to, n = 10, done) { // coins travelling to the purse
    if (calm()) { done && done(); return; }
    for (let i = 0; i < n; i++) shows.push({ t: 0, d: .55 + i * .05, f: (k) => { const q = k * k * (3 - 2 * k), x = from.x + (to.x - from.x) * q + Math.sin(k * Math.PI) * (i % 2 ? 40 : -40) * (i / n), y = from.y + (to.y - from.y) * q - Math.sin(k * Math.PI) * 60; cx.fillStyle = i % 2 ? C.w : C.kitchen; cx.beginPath(); cx.arc(x, y, 5 - 2 * k, 0, TAU); cx.fill(); } });
    setTimeout(() => done && done(), 620); wake();
  }

  // r: place column, m: where the side that caused it sits, m.far: the other side
  const poly = (pts, c) => { cx.fillStyle = c; cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(...p) : cx.moveTo(...p)); cx.closePath(); cx.fill(); cx.strokeStyle = C.k; cx.lineWidth = 2.5; cx.lineJoin = 'round'; cx.stroke(); };
  const at = (x, y, rot, s, f) => { cx.save(); cx.translate(x, y); cx.rotate(rot); cx.scale(s, s); f(); cx.restore(); };
  const ease = k => 1 - (1 - k) ** 3, page = () => { poly([[-11, -15], [11, -15], [11, 15], [-11, 15]], C.w); cx.beginPath(); for (const y of [-8, -2, 4]) { cx.moveTo(-6, y); cx.lineTo(6, y); } cx.stroke(); };
  const bloom = (c, c2) => { cx.lineWidth = 2; cx.strokeStyle = C.k; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; cx.fillStyle = c; cx.beginPath(); cx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 5.5, 0, TAU); cx.fill(); cx.stroke(); } cx.fillStyle = c2; cx.beginPath(); cx.arc(0, 0, 6, 0, TAU); cx.fill(); cx.stroke(); };
  const PH = {
    nameday(k, r, m) { const cs = [C.ember, C.kitchen, C.fence, C.road]; for (let i = 0; i < 9; i++) { const x = r.left + r.width * (i + .5) / 9, y = m.y - 40 + Math.sin(i / 8 * Math.PI) * 22 - (1 - ease(k)) * 80; poly([[x - r.width / 20, y], [x + r.width / 20, y], [x, y + 20 + Math.sin(k * 20 + i) * 3]], cs[i % 4]); } },
    picnic(k, r, m) { swirl(k, r, m, C.road, C.kitchen); at(m.x, m.y, Math.sin(k * 9) * .1, 1.2 * ease(k), () => { for (let i = 0; i < 9; i++) { cx.fillStyle = i % 2 ? C.ember : C.w; cx.fillRect(-24 + i % 3 * 16, -24 + (i / 3 | 0) * 16, 16, 16); } }); },
    eve(k, r, m) { cx.fillStyle = C.w; for (let i = 0; i < 30; i++) { cx.beginPath(); cx.arc(r.left + (i * 61) % r.width, r.top + ((i * 89) % r.height + k * 90) % r.height, 1.5 + i % 3, 0, TAU); cx.fill(); } at(m.x, m.y - 10, k * 2, ease(k) * 1.6, () => poly(Array.from({ length: 16 }, (_, i) => [Math.cos(i * TAU / 16) * (i % 2 ? 9 : 24), Math.sin(i * TAU / 16) * (i % 2 ? 9 : 24)]), C.kitchen)); },
    health(k, r, m) { const s = k < .25 ? 3 - k * 8 : 1; at(m.x, m.far, -.2, s * 1.5, () => { cx.strokeStyle = C.ember; cx.lineWidth = 6; cx.beginPath(); cx.arc(0, 0, 25, 0, TAU); cx.moveTo(-12, -12); cx.lineTo(12, 12); cx.moveTo(12, -12); cx.lineTo(-12, 12); cx.stroke(); }); },
    chase(k, r, m) { cx.strokeStyle = C.w; cx.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = r.left + ((i * 53 + k * 620) % (r.width + 40)) - 20, y = m.far - 45 + (i * 37) % 90; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 20, y); cx.stroke(); } at(m.x, m.far, -1.1 + ease(k) * 1.7, 1.5, () => { poly([[-3, 0], [3, 0], [3, -34], [-3, -34]], C.kitchen); poly([[-11, -34], [11, -34], [14, -54], [-14, -54]], C.road); }); },
    shame(k, r, m) { for (let i = 0; i < 9; i++) { const x = r.left + r.width * (.14 + (i % 3) * .36), y = m.far - 44 + (i / 3 | 0) * 42, o = Math.max(.05, Math.min(1, k * 6 - i * .3)); cx.fillStyle = C.w; cx.strokeStyle = C.k; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(x, y, 14, 9 * o, 0, 0, TAU); cx.fill(); cx.stroke(); cx.fillStyle = C.k; cx.beginPath(); cx.arc(x + (m.x - x) * .06, y, 4 * o, 0, TAU); cx.fill(); } },
    letter(k, r, m) { const y = m.far + (m.y - m.far) * ease(k); at(m.x + Math.sin(k * 9) * 16, y, Math.sin(k * 8) * .25, 1.6, () => { poly([[-20, -13], [20, -13], [20, 13], [-20, 13]], C.w); cx.beginPath(); cx.moveTo(-20, -13); cx.lineTo(0, 3); cx.lineTo(20, -13); cx.stroke(); cx.fillStyle = C.ember; cx.beginPath(); cx.arc(0, 3, 5, 0, TAU); cx.fill(); }); },
    march(k, r, m) { for (let i = 0; i < 5; i++) { const x = r.left - 30 + (r.width + 60) * ((k * 1.1 + i * .18) % 1.15), y = m.y - Math.abs(Math.sin(k * 26 + i)) * 9; poly([[x - 1.5, y + 26], [x + 1.5, y + 26], [x + 1.5, y - 30], [x - 1.5, y - 30]], C.kitchen); poly([[x, y - 30], [x + 24, y - 30], [x + 24, y - 4], [x + 12, y - 10], [x, y - 4]], i % 2 ? C.ember : C.choir); } ring(k, { x: m.x, y: m.far }, r.width * .5, C.choir, 7); },
    works(k, r, m) { const h = 18, y = m.far + (1 - ease(Math.min(1, k * 2))) * -120; for (const dy of [-22, 8]) { cx.save(); cx.beginPath(); cx.rect(r.left, y + dy, r.width, h); cx.clip(); cx.fillStyle = C.w; cx.fillRect(r.left, y + dy, r.width, h); cx.fillStyle = C.ember; for (let x = -40; x < r.width + 40; x += 28) { cx.beginPath(); cx.moveTo(r.left + x, y + dy + h); cx.lineTo(r.left + x + 14, y + dy + h); cx.lineTo(r.left + x + 30, y + dy); cx.lineTo(r.left + x + 16, y + dy); cx.fill(); } cx.restore(); cx.strokeStyle = C.k; cx.lineWidth = 3; cx.strokeRect(r.left, y + dy, r.width, h); } },
    speech(k) { for (let i = 0; i < 26; i++) at((i * 131) % W + Math.sin(k * 7 + i) * 24, ((i * 89) % H + k * 420) % H, Math.sin(k * 6 + i) * .7, 1 + i % 3 * .3, page); },
    family(k, r, m) { for (let i = 0; i < 3; i++) at(m.x + (i - 1) * r.width * .28, m.y, k * 2, 1.7 * ease(Math.max(0, Math.min(1, k * 4 - i * .6))), () => bloom(C[m.el] || C.kitchen, C.w)); },
    wedding(k, r, m) { const cs = [C.kitchen, C.fence, C.road, C.choir, C.ember]; for (let i = 0; i < 10; i++) { const a = k * 5 + i * TAU / 10, d = r.width * .62 * ease(k); at(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d * .8, a, 1.5, () => bloom(cs[i % 5], C.w)); } },
  };
  function ring(k, m, R, c, w) { if (k <= 0) return; cx.strokeStyle = c; cx.lineWidth = w * (1 - k) + .5; cx.beginPath(); cx.arc(m.x, m.y, R * Math.sqrt(k), 0, TAU); cx.stroke(); }
  function swirl(k, r, m, c1, c2) { cx.lineWidth = 4; cx.lineCap = 'round'; for (let i = 0; i < 4; i++) { cx.strokeStyle = i % 2 ? c1 : c2; const y = m.y - 40 + i * 24, x = r.left - r.width * .3 + r.width * 1.300 * k; cx.beginPath(); cx.moveTo(x - 60, y); cx.lineTo(x, y); cx.arc(x, y - 9, 9, Math.PI / 2, -Math.PI, true); cx.stroke(); } }
  function phen(key, r, m, d) { if (calm()) return; shows.push({ t: 0, d, f: k => { cx.save(); if (key !== 'speech' && key !== 'wedding') { cx.beginPath(); cx.rect(r.left - 6, r.top - 6, r.width + 12, r.height + 12); cx.clip(); } cx.globalAlpha = Math.min(1, (1 - k) * 3, k * 8); PH[key](k, r, m); cx.restore(); } }); wake(); }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    if (fronts.length && !document.hidden) drizzle(dt);
    parts = parts.filter(p => (p.life -= dt) > 0 && parts.length < 1500);
    for (const p of parts) {
      p.x += p.vx * dt || 0; p.y += p.vy * dt || 0; if (p.g) p.vy += p.g * dt; if (p.wob) p.x += Math.sin(now / 400 + p.s * 9) * .3; if (p.vr) p.r += p.vr * dt;
      const c = p.clip; if (c && (p.x < c.left || p.x > c.right || p.y < c.top || p.y > c.bottom)) continue;
      cx.globalAlpha = Math.min(1, p.life * 3) * (c ? .6 : 1); cx.fillStyle = cx.strokeStyle = p.c || C[p.el];
      if (p.t === 'dot') { cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, TAU); cx.fill(); }
      else if (p.t === 'note') { cx.lineWidth = 2; cx.beginPath(); cx.ellipse(p.x, p.y, p.s, p.s * .75, -.4, 0, TAU); cx.fill(); cx.beginPath(); cx.moveTo(p.x + p.s * .85, p.y); cx.lineTo(p.x + p.s * .85, p.y - p.s * 3.4); cx.lineTo(p.x + p.s * 2.2, p.y - p.s * 2.4); cx.stroke(); }
      else if (p.t === 'say') { cx.beginPath(); cx.ellipse(p.x, p.y, p.s * 1.7, p.s, 0, 0, TAU); cx.moveTo(p.x - 2, p.y + p.s * .6); cx.lineTo(p.x - 6, p.y + p.s * 1.8); cx.lineTo(p.x + 3, p.y + p.s * .8); cx.fill(); }
      else if (p.t === 'streak') { cx.lineWidth = 1.800; const s = p.clip ? p.s : p.s * 3; const q = Math.hypot(p.vx, p.vy) || 1; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx / q * s, p.y - p.vy / q * s); cx.stroke(); }
      else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r + p.life * 4); cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .7); cx.restore(); }
    }
    cx.globalAlpha = 1;
    shows = shows.filter(s => (s.t += dt) < s.d); for (const s of shows) s.f(s.t / s.d);
    if (parts.length || shows.length || fronts.length) raf = requestAnimationFrame(frame); else { raf = 0; cx.clearRect(0, 0, W, H); }
  }
  TB.fx = { boot, colours, weather, burst, sparks, confetti, fly, phen, clear: () => { fronts = []; parts = []; } };
})();
