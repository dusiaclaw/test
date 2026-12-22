// Small point-and-click engine: walking, action dial, items, speech, choices, saving.
const Game = (() => {
  const W = 1280, H = 720, SAVE = 'long-noon-save-1';
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt));
  const POSES = { // [back upper, back fore, front upper, front fore] in degrees, 0 = down, 90 = forward
    idle: [-52, 62, 6, 16], walk: [-4, 14, 4, 24], point: [-52, 62, 62, 100], reach: [-20, 10, 66, 96],
    think: [-52, 62, 42, 196], shrug: [-38, -112, 40, 112], startle: [-60, -140, 60, 140],
  };
  const hero = { x: 400, y: 652, scale: 1, face: 1, turn: 1, phase: 0, walk: 0, t: 0, arms: [...POSES.idle], pose: 'idle', handF: 'fist', handB: 'fist',
    lookX: .7, lookY: 0, lid: 0, wide: 0, brow: 0, mouth: 'rest', tilt: 0, lean: 0, hair: 0, sway: 0, target: null, blink: 2, nod: 0 };
  let scene, state, busy = false, dial = null, speech = null, choices = null, card = null, selected = null, reveal = 0, mouse = { x: 0, y: 0, on: false }, hover = null, time = 0, walkDone = null, fade = 1, run = 0;

  const fresh = () => ({ flags: {}, items: [], x: null, y: null });
  const save = () => { try { state.x = hero.x; state.y = hero.y; localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* private mode: play on without saving */ } };
  function load() { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.flags && Array.isArray(s.items)) return s; } catch { /* unreadable save: start fresh */ } return fresh(); }

  // --- things scripts can do. Each promise dies quietly if the game is restarted meanwhile.
  const live = fn => { const r = run; return new Promise(res => fn(v => { if (r === run) res(v); })); };
  const wait = s => live(done => { timers.push({ t: s, done }); });
  let timers = [];
  function walkTo(x, y) {
    const b = scene.walk; x = clamp(x, b.x0, b.x1); y = clamp(y, b.y0, b.y1);
    if (walkDone) { const d = walkDone; walkDone = null; d(false); }
    if (Math.hypot(x - hero.x, (y - hero.y) * 1.6) < 8) return Promise.resolve(true);
    return live(done => { hero.target = { x, y }; walkDone = done; });
  }
  const face = d => { hero.face = Math.sign(d) || 1; };
  function pose(name = 'idle', hand = 'fist') { hero.pose = name; hero.handF = name === 'point' ? 'point' : name === 'shrug' || name === 'reach' || name === 'startle' ? 'open' : hand; hero.handB = name === 'shrug' || name === 'startle' ? 'open' : 'fist'; }
  function say(who, text) {
    return live(done => { speech = { who, text, t: 0, len: Math.max(1.5, .75 + text.length * .058), done: () => { speech = null; done(); } }; });
  }
  const ask = opts => live(done => { choices = { opts, done: i => { choices = null; done(i); } }; });
  const has = i => state.items.includes(i);
  const give = i => { if (!has(i)) state.items.push(i); };
  const take = i => { state.items = state.items.filter(v => v !== i); if (selected === i) selected = null; };
  const showCard = (title, text) => live(done => { card = { title, text, t: 0, done: () => { card = null; done(); } }; });
  async function script(fn) {
    if (busy) return; busy = true; const r = run;
    try { await fn(); } finally { if (r === run) { pose(); busy = false; save(); } }
  }

  async function act(spot, verb, item) {
    const r = run, ok = await walkTo(...spot.stand);
    if (r !== run || !ok || busy) return;
    face(spot.faceX - hero.x);
    script(() => item ? (spot.use && spot.use[item] ? spot.use[item]() : scene.noUse(item, spot)) : spot[verb]());
  }

  // --- input
  const BTN = { hint: [1168, 48], restart: [1236, 48] };
  const slot = i => [58 + i * 84, 662];
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  const spotAt = (x, y) => scene.spots.find(s => inPoly(s.area, x, y));
  const near = ([a, b], x, y, r) => Math.hypot(x - a, y - b) < r;
  const dialAt = (x, y) => { const dx = x - dial.x, dy = y - dial.y; if (Math.hypot(dx, dy) > 88) return null; const a = (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360; return a < 120 ? 'eye' : a < 240 ? 'mouth' : 'hand'; };
  const choiceBox = i => { const n = choices.opts.length; return [190, 700 - (n - i) * 52, 900, 46]; };
  const choiceAt = (x, y) => choices.opts.findIndex((_, i) => { const [a, b, w, h] = choiceBox(i); return x > a && x < a + w && y > b && y < b + h; });

  function tap(x, y) {
    if (card) { if (card.t > .6) card.done(); return; }
    if (choices) { const i = choiceAt(x, y); if (i >= 0) choices.done(i); return; }
    if (speech) { if (speech.t > .15) speech.done(); return; }
    if (near(BTN.restart, x, y, 32)) { if (!busy) askRestart(); return; }
    if (near(BTN.hint, x, y, 32)) { reveal = 3; return; }
    if (busy) return;
    if (dial) {
      const v = dialAt(x, y), s = dial.spot; dial = null;
      if (v) { act(s, v); return; }
    }
    for (let i = 0; i < state.items.length; i++) if (near(slot(i), x, y, 42)) {
      const it = state.items[i];
      if (selected === it) { selected = null; script(() => scene.items[it].look()); } else selected = it;
      return;
    }
    const s = spotAt(x, y);
    if (selected) { const it = selected; selected = null; if (s) { act(s, null, it); return; } }
    if (s) { dial = { spot: s, x: clamp(x, 100, W - 100), y: clamp(y, 140, H - 100), t: 0 }; return; }
    walkTo(x, y).then(ok => { if (ok) save(); });
  }
  const askRestart = () => { dial = null; script(async () => { const i = await ask(['Start again from the beginning', 'Keep playing']); if (i === 0) restart(); }); };
  function restart() { run++; timers = []; speech = choices = card = dial = selected = null; walkDone = null; hero.target = null; busy = false; state = fresh(); save(); begin(); }

  const toGame = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = toGame(e); mouse = { x, y, on: e.pointerType === 'mouse' }; tap(x, y); });
  canvas.addEventListener('pointermove', e => { const [x, y] = toGame(e); mouse = { x, y, on: e.pointerType === 'mouse' }; });
  canvas.addEventListener('pointerleave', () => { mouse.on = false; });
  addEventListener('keydown', e => {
    if (e.repeat || !scene) return;
    if (e.key === 'Escape') { dial = null; selected = null; } else if (e.key === ' ' || e.key === 'Enter') { if (speech) speech.done(); else if (card && card.t > .6) card.done(); } else if (e.key === 'h') reveal = 3;
    else if (choices && +e.key >= 1 && +e.key <= choices.opts.length) choices.done(+e.key - 1);
  });

  // --- animation
  function update(dt) {
    time += dt; hero.t = time;
    const due = []; timers = timers.filter(q => { q.t -= dt; if (q.t <= 0) due.push(q); return q.t > 0; }); due.forEach(q => q.done());
    if (speech) { speech.t += dt; if (speech.t > speech.len) speech.done(); }
    if (dial) dial.t += dt; if (card) card.t += dt; reveal = Math.max(0, reveal - dt); fade = Math.max(0, fade - dt * 1.1);
    const b = scene.walk, h = hero; h.scale = .94 + .2 * (h.y - b.y0) / (b.y1 - b.y0);
    let moving = false;
    if (h.target) {
      const dx = h.target.x - h.x, dy = h.target.y - h.y, d = Math.hypot(dx, dy * 1.6), step = 235 * h.scale * dt * clamp(h.walk + .25, 0, 1);
      if (Math.abs(dx) > 4) h.face = Math.sign(dx);
      if (d <= step) { h.x = h.target.x; h.y = h.target.y; h.target = null; const f = walkDone; walkDone = null; if (f) f(true); }
      else { h.x += dx / d * step; h.y += dy / d * step; h.phase += step / (4 * Art.STRIDE * h.scale); moving = true; }
    }
    h.walk = ease(h.walk, moving ? 1 : 0, 12, dt);
    h.turn = ease(h.turn, h.face, 16, dt); if (Math.abs(h.turn) < .12) h.turn = .12 * h.face;
    const target = POSES[moving ? 'walk' : h.pose];
    h.arms = h.arms.map((v, i) => ease(v, target[i], i % 2 ? 9 : 12, dt)); // forearms trail the upper arms
    h.blink -= dt; if (h.blink < -.16) h.blink = 1.8 + Math.random() * 3; h.lid = h.blink < 0 ? Math.sin(-h.blink / .16 * Math.PI) : 0;
    const talking = speech && speech.who === 'hero', startled = h.pose === 'startle';
    const beat = talking && speech.t < speech.len - .5 ? Math.floor(speech.t * 9) : -1, ch = beat >= 0 ? speech.text.charCodeAt((beat * 2) % speech.text.length) : 0;
    h.mouth = startled && !talking ? 'ooh' : beat < 0 ? (h.pose === 'think' ? 'flat' : 'rest') : ['small', 'wide', 'flat', 'ooh', 'small'][ch % 5];
    h.wide = ease(h.wide, startled ? 1 : 0, 14, dt); h.brow = ease(h.brow, startled ? 1.4 : h.pose === 'shrug' ? 1 : h.pose === 'think' ? -.4 : beat % 5 === 0 ? .5 : 0, 10, dt);
    let lx = .7, ly = 0;
    const hy = h.y - 300 * h.scale;
    if (h.pose === 'think') { lx = .4; ly = -.8; } else if (mouse.on && !busy && !moving) { lx = clamp((mouse.x - h.x) * h.face / 220, -.8, 1); ly = clamp((mouse.y - hy) / 260, -1, 1); }
    h.lookX = ease(h.lookX, lx, 14, dt); h.lookY = ease(h.lookY, ly, 14, dt);
    const tilt = h.pose === 'think' ? -.06 : h.pose === 'shrug' ? .09 : talking ? Math.sin(speech.t * 5.2) * .035 : Math.sin(time * 1.1) * .012 + h.lookY * .04;
    const old = h.tilt; h.tilt = ease(h.tilt, tilt, 9, dt); h.lean = ease(h.lean, moving ? .055 : startled ? -.07 : 0, 9, dt);
    h.sway = ease(h.sway, moving ? .6 : 0, 5, dt); h.hair = ease(h.hair, (old - h.tilt) * 6 - (moving ? .06 : 0) + Math.sin(h.phase * 12.57) * .03 * h.walk, 8, dt);
    scene.update(dt, api);
    hover = mouse.on && !busy && !dial && !card && !choices ? spotAt(mouse.x, mouse.y) : null;
    canvas.style.cursor = mouse.on && (hover || dial && dialAt(mouse.x, mouse.y) || choices && choiceAt(mouse.x, mouse.y) >= 0 || near(BTN.hint, mouse.x, mouse.y, 32) || near(BTN.restart, mouse.x, mouse.y, 32) || state.items.some((_, i) => near(slot(i), mouse.x, mouse.y, 42))) ? 'pointer' : 'default';
  }

  // --- drawing
  const font = z => { ctx.font = `${z}px Boogaloo, "Comic Sans MS", cursive`; };
  function balanced(t, max) { // same number of lines, but no lonely last word
    const n = wrap(t, max).length; let m = max; while (n > 1 && m > 120 && wrap(t, m - 12).length === n) m -= 12; return wrap(t, m);
  }
  function wrap(t, max) { const out = []; let l = ''; for (const w of t.split(' ')) { const n = l ? l + ' ' + w : w; if (ctx.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; } out.push(l); return out; }
  function label(t, x, y, z, k, w = 8, align = 'center') { font(z); ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1a0a1e'; ctx.lineWidth = w; ctx.strokeText(t, x, y); ctx.fillStyle = k; ctx.fillText(t, x, y); }
  function draw() {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.drawImage(scene.image, 0, 0, W, H); scene.drawBack(ctx, time, calm); scene.drawActors(ctx); Art.hero(ctx, hero); scene.drawFront(ctx, time, calm);
    if (reveal > 0) for (const s of scene.spots) { const [x, y] = s.tag, a = Math.min(1, reveal * 2); ctx.globalAlpha = a; ctx.strokeStyle = '#1a0a1e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.stroke(); label(s.name, x, y - 20, 24, '#fff3d0', 7); ctx.globalAlpha = 1; }
    if (!busy || state.items.length) state.items.forEach((it, i) => { const [x, y] = slot(i); Art.plate(ctx, x, y, .6, selected === it); Art.icon(ctx, it, x, y, 1.05); });
    if (!busy) {
      for (const [k, t] of [['hint', '?'], ['restart', '↺']]) { const [x, y] = BTN[k]; Art.plate(ctx, x, y, .42, near(BTN[k], mouse.x, mouse.y, 32) && mouse.on); ctx.font = k === 'hint' ? '32px Boogaloo, cursive' : 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a1326'; ctx.fillText(t, x, y + 11); }
      const t = selected ? `Use ${scene.items[selected].name} on ${hover ? hover.name.toLowerCase() : '...'}` : hover && !reveal ? hover.name : '';
      if (t) label(t, 640, 700, 28, '#fff3d0');
    }
    if (dial) { const q = Math.min(1, dial.t / .16), s = calm ? 1.35 : 1.35 * (q + Math.sin(q * Math.PI) * .18); Art.dial(ctx, dial.x, dial.y, Math.max(.05, s), mouse.on ? dialAt(mouse.x, mouse.y) : null); label(dial.spot.name, dial.x, dial.y - 98, 28, '#fff3d0'); }
    if (speech) {
      const a = speech.who === 'hero' ? { x: hero.x, y: hero.y - 372 * hero.scale, k: '#ffe27a' } : scene.speakers[speech.who];
      font(33); const ls = balanced(speech.text, 440), w = Math.max(...ls.map(l => ctx.measureText(l).width)) / 2 + 24, x = clamp(a.x, w, W - w), y = Math.max(44, a.y - (ls.length - 1) * 37);
      ls.forEach((l, i) => label(l, x, y + i * 37, 33, a.k));
    }
    if (choices) {
      const top = choiceBox(0)[1], G = ctx.createLinearGradient(0, top - 60, 0, top + 20); G.addColorStop(0, 'rgba(20,8,30,0)'); G.addColorStop(1, 'rgba(20,8,30,.86)'); ctx.fillStyle = G; ctx.fillRect(0, top - 60, W, H - top + 60);
      choices.opts.forEach((o, i) => { const [x, y, , h] = choiceBox(i), hot = mouse.on && choiceAt(mouse.x, mouse.y) === i; label(o, x + 20 + (hot ? 8 : 0), y + h * .7, 31, hot ? '#ffe27a' : '#8fe8dc', 6, 'left'); });
    }
    if (card) { const a = Math.min(1, card.t * 1.6); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(20,8,30,.82)'; ctx.fillRect(0, 0, W, H); label(card.title, 640, 320, 76, '#ffc65a', 12); font(32); balanced(card.text, 820).forEach((l, i) => label(l, 640, 392 + i * 42, 32, '#fff3d0')); if (card.t > 1) label('Tap to continue', 640, 640, 26, '#8fe8dc', 6); ctx.globalAlpha = 1; }
    if (fade > 0) { ctx.fillStyle = `rgba(16,6,26,${fade})`; ctx.fillRect(0, 0, W, H); }
  }

  function resize() {
    const s = Math.min(innerWidth / W, innerHeight / H), d = Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = W * s + 'px'; canvas.style.height = H * s + 'px';
    const w = Math.min(1920, Math.max(640, Math.round(W * s * d))); if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * H / W); }
  }
  addEventListener('resize', resize);

  function begin() {
    const s = scene.start; hero.x = state.x ?? s.x; hero.y = state.y ?? s.y; hero.face = hero.turn = 1; pose(); fade = 1; scene.enter(api);
  }
  let last = 0;
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; update(dt); draw(); requestAnimationFrame(frame); }
  async function start(sc) {
    scene = sc; state = load(); resize(); scene.image = new Image(); scene.image.src = scene.src;
    try { await scene.image.decode(); } catch { document.getElementById('msg').textContent = 'The artwork could not load. Please check your connection and reload.'; return; }
    try { await document.fonts.load('30px Boogaloo'); } catch { /* fallback font is fine */ }
    document.getElementById('msg').remove(); begin(); requestAnimationFrame(frame);
  }
  const api = { hero, say, ask, wait, walkTo, face, pose, has, give, take, script, showCard, ease, clamp, save, start,
    get flags() { return state.flags; }, get busy() { return busy; }, get speech() { return speech; }, get choices() { return choices; }, get dial() { return dial; }, get card() { return card; }, get items() { return state.items; } };
  return api;
})();
