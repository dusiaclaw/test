// Cartoon characters drawn as jointed cut-outs. Feet are at (0,0), y goes up as negative.
const Art = (() => {
  const INK = '#2a1326', cache = new Map();
  const P = d => { if (typeof d !== 'string') return d; let p = cache.get(d); if (!p) cache.set(d, p = new Path2D(d)); return p; };
  let g;
  const fill = (d, k) => { g.fillStyle = k; g.fill(P(d)); };
  const line = (d, w = 3, k = INK) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(P(d)); };
  // Flat colour, hard-edged shade shapes clipped inside, ink outline on top.
  function cel(d, k, parts = [], w = 3) {
    const p = P(d); g.fillStyle = k; g.fill(p);
    if (parts.length) { g.save(); g.clip(p); for (const [q, c] of parts) fill(q, c); g.restore(); }
    line(p, w);
  }
  const at = (x, y, r, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); fn(); g.restore(); };
  const ellipse = (x, y, rx, ry) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, 7); return p; };

  // Tapered two-part limb through a, b, c with one continuous outline.
  function limbPath(pts, rs) {
    const p = new Path2D();
    pts.forEach(([x, y], i) => { p.moveTo(x + rs[i], y); p.arc(x, y, rs[i], 0, Math.PI * 2); });
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, r = rs[i], s = rs[i + 1];
      // Same winding as the arcs, so overlaps never cancel out.
      p.moveTo(a[0] - nx * r, a[1] - ny * r); p.lineTo(b[0] - nx * s, b[1] - ny * s);
      p.lineTo(b[0] + nx * s, b[1] + ny * s); p.lineTo(a[0] + nx * r, a[1] + ny * r); p.closePath();
    }
    return p;
  }
  function limb(pts, rs, base, shade, light, off = [-5, 5]) {
    g.fillStyle = INK; g.fill(limbPath(pts, rs.map(r => r + 1.6)));
    const p = limbPath(pts, rs.map(r => r - 1.4)); g.fillStyle = base; g.fill(p);
    g.save(); g.clip(p);
    g.fillStyle = shade; g.fill(limbPath(pts.map(([x, y]) => [x + off[0] * 1.5, y + off[1] * 1.5]), rs.map(r => r * .85)));
    if (light) { g.fillStyle = light; g.fill(limbPath(pts.map(([x, y]) => [x - off[0] * 2.5, y - off[1] * 2.1]), rs.map(r => r * .9))); }
    g.restore();
  }
  const ik = (hx, hy, fx, fy, L) => { // knee bends forward
    const dx = fx - hx, dy = fy - hy, d = Math.min(Math.hypot(dx, dy), 2 * L - .01), h = Math.sqrt(L * L - d * d / 4);
    return [hx + dx / 2 + dy / d * h, hy + dy / 2 - dx / d * h];
  };

  const Y = '#e8a72e', Yd = '#a8582e', Yl = '#ffe08a', T = '#4a3a6e', Td = '#2c2250', Tl = '#8a6a9a',
    Sk = '#d88f62', Sd = '#a55a4c', Hr = '#4a1f35', Hd = '#2c1230';
  const STRIDE = 34;
  const rad = d => d * Math.PI / 180;

  function hand(x, y, a, type, back) {
    at(x, y, a, () => {
      const base = back ? Sd : Sk;
      if (type === 'point') {
        cel('M-3 -9C4 -13 12 -12 17 -8L42 -10C48 -10 48 -2 42 -2L24 1C27 8 21 13 11 12L-3 10Z', base, [['M-6 4H30V16H-6Z', Sd]], 2.6);
        line('M12 1L23 2M10 7L20 8', 2);
      } else if (type === 'open') {
        cel('M-3 -8C2 -12 6 -18 11 -17C15 -16 13 -10 12 -8L27 -9C32 -8 32 -4 28 -3L31 1C33 5 30 7 27 6L25 9C22 12 8 12 -3 9Z', base, [['M-6 4H34V16H-6Z', Sd]], 2.6);
        line('M17 -3L28 -3M17 3L27 5', 2);
      } else {
        cel('M-3 -8C6 -11 17 -10 20 -4C22 4 18 11 9 11L-3 9Z', base, [['M-6 4H24V16H-6Z', Sd]], 2.6);
        line('M10 0C14 -1 17 0 18 2', 2);
      }
    });
  }
  function arm(sx, sy, a1, a2, type, back) {
    const e = [sx + 54 * Math.sin(rad(a1)), sy + 54 * Math.cos(rad(a1))];
    const w = [e[0] + 46 * Math.sin(rad(a2)), e[1] + 46 * Math.cos(rad(a2))];
    hand(w[0] + 5 * Math.sin(rad(a2)), w[1] + 5 * Math.cos(rad(a2)), rad(90 - a2), type, back);
    limb([[sx, sy], e, w], [15, 14, 12.5], Y, Yd, back ? null : Yl, back ? [-3, 6] : [-4, 5]);
    const c = Math.cos(rad(a2)), s = Math.sin(rad(a2)), cx = w[0] - 11 * s, cy = w[1] - 11 * c;
    g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - 12 * c, cy + 12 * s); g.lineTo(cx + 12 * c, cy - 12 * s); g.stroke();
  }

  const MOUTHS = {
    rest: () => line('M12 -266C19 -262 27 -264 32 -270', 2.8),
    flat: () => line('M14 -266L30 -267', 2.8),
    small: () => cel('M16 -269C20 -272 28 -272 30 -268C29 -262 18 -261 16 -269Z', '#5a1428', [], 2.4),
    wide: () => cel('M11 -271C18 -274 28 -274 33 -272C32 -260 26 -255 21 -256C15 -257 11 -263 11 -271Z', '#5a1428', [['M12 -262C20 -266 28 -264 32 -258V-250H12Z', '#d8585a'], ['M10 -276H34V-269H10Z', '#fff6e0']], 2.4),
    ooh: () => cel(ellipse(23, -265, 5.5, 7), '#5a1428', [], 2.4),
  };

  function heroHead(h) {
    const cy = h.hair; // hair lags a little behind the head
    at(-10, -300, cy, () => at(10, 300, 0, () => cel('M-14 -254C-38 -246 -52 -262 -44 -278C-62 -286 -60 -310 -46 -316C-50 -338 -28 -354 -10 -346C4 -362 34 -356 38 -340L20 -280Z', Hd)));
    cel('M-18 -316C-20 -340 32 -342 37 -314C37 -306 40 -302 49 -295C56 -288 50 -280 39 -281C39 -270 36 -256 23 -250C8 -246 -8 -260 -13 -276C-18 -288 -18 -300 -18 -316Z', Sk,
      [['M-24 -330H-2C-4 -290 2 -266 24 -254V-240H-30Z', Sd], ['M28 -258C38 -266 39 -276 39 -281L34 -281C34 -272 32 -264 26 -258ZM40 -300L52 -290L46 -286Z', '#ffc99a']]);
    line('M38 -281C34 -280 32 -283 33 -286', 2.4);
    for (const [x, w] of [[13, 7], [30, 5.6]]) {
      const ry = 9 * (1 + h.wide * .22), p = ellipse(x, -303, w, ry);
      g.fillStyle = '#fff6e0'; g.fill(p); g.save(); g.clip(p);
      g.fillStyle = INK; g.beginPath(); g.ellipse(x + w * .5 * h.lookX, -302 + 5 * h.lookY, 2.8, 3.8, 0, 0, 7); g.fill();
      if (h.lid > 0) { g.fillStyle = Sd; g.fillRect(x - 9, -303 - ry - 1, 18, (2 * ry + 2) * h.lid); g.fillStyle = INK; g.fillRect(x - 9, -304 - ry + (2 * ry + 2) * h.lid, 18, 2.4); }
      g.restore(); line(p, 2.2);
    }
    at(0, -h.brow * 5, 0, () => line('M3 -317C8 -324 14 -324 19 -320M27 -321C31 -325 35 -323 37 -319', 4, Hd));
    (MOUTHS[h.mouth] || MOUTHS.rest)();
    for (const [x, y] of [[4, -288], [9, -285], [5, -282]]) { g.fillStyle = '#a04a3c'; g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fill(); }
    at(-10, -300, cy * .5, () => at(10, 300, 0, () => {
      cel('M-14 -274C-28 -284 -24 -300 -12 -304C-10 -318 2 -324 12 -324C24 -324 36 -322 40 -318C54 -326 50 -344 36 -346C24 -364 0 -364 -8 -352C-30 -360 -50 -340 -44 -320C-60 -308 -56 -286 -40 -280C-44 -262 -24 -250 -12 -260C-6 -266 -8 -272 -14 -274Z', Hr,
        [['M-70 -330C-50 -300 -30 -290 -20 -250H-70Z', Hd], ['M4 -354C20 -358 34 -350 42 -336L36 -334C28 -346 18 -350 4 -348ZM-2 -340C8 -344 20 -342 28 -334L24 -331C16 -337 8 -338 0 -335Z', '#d8693e']], 3.2);
      line('M-38 -318C-32 -326 -22 -326 -18 -318M-40 -282C-34 -278 -28 -282 -28 -288M-8 -352C-2 -346 0 -340 -4 -334', 2.2, Hd);
    }));
    at(-10, -268, -cy * 2.5, () => line('M0 0C-2 6 -1 10 1 12', 4, '#ffd35a'));
  }

  function hero(ctx, h) {
    g = ctx; g.save(); g.translate(h.x, h.y); g.lineCap = g.lineJoin = 'round';
    const k = h.scale;
    g.fillStyle = 'rgba(38,14,50,.55)'; g.beginPath(); g.ellipse(-4, 4 * k, 62 * k, 12 * k, 0, 0, 7); g.fill();
    g.scale(k * h.turn, k);
    const w = h.walk, ph = h.phase * Math.PI * 2;
    // Feet: half the cycle planted and sliding back, half lifted and swinging forward.
    const foot = (p, rest) => {
      p = ((p % 1) + 1) % 1;
      const st = p < .5, q = st ? p * 2 : (p - .5) * 2;
      const x = st ? STRIDE - 2 * STRIDE * q : -STRIDE + 2 * STRIDE * (q * q * (3 - 2 * q));
      const y = st ? 0 : -Math.sin(q * Math.PI) * 20, r = st ? 0 : Math.sin(q * Math.PI * 2) * .35;
      return [rest + (x + 4 - rest) * w, y * w, r * w];
    };
    const bob = w * Math.abs(Math.cos(ph)) * 5 - w * 4, breathe = Math.sin(h.t * 2.1) * (1 - w);
    const leg = (p, rest, hx, front) => {
      const [fx, fy, fr] = foot(p, rest), hip = [hx, -152 - bob], an = [fx, fy - 16];
      limb([hip, ik(hip[0], hip[1], an[0], an[1], 70), an], [15, 13, 12], front ? T : Td, Td, front ? Tl : null, [-6, 2]);
      at(fx, fy, fr, () => cel('M-15 -24C-14 -10 -20 -2 -14 5C3 8 23 8 36 4C38 -8 20 -10 14 -24Z', front ? '#8a4438' : '#6a3038', [['M-24 -5H46V12H-24Z', '#421c34'], ...(front ? [['M7 -22C11 -10 20 -8 32 -4L34 -9C22 -12 16 -14 14 -24Z', '#e89a5a']] : [])]));
    };
    leg(h.phase + .5, -26, -12, false); leg(h.phase, 20, 12, true);
    g.translate(0, -bob); g.save(); g.translate(0, -152); g.rotate(h.lean); g.scale(1 - breathe * .004, 1 + breathe * .008); g.translate(0, 152);
    const s = Math.sin(ph) * 7 * w - h.sway * 14, s2 = Math.cos(ph) * 5 * w;
    cel(`M-26 -236C-44 -190 -50 -130 ${-66 + s} ${-70 - s2}C${-50 + s} -58 ${-36 + s} -70 ${-24 + s} -62C${-14 + s} -58 ${-8 + s} -68 ${-2 + s} -72C${10 + s} -60 ${20 + s} -70 ${32 + s} -62C${42 + s} -58 ${50 + s} -66 ${56 + s} ${-78 + s2}C46 -130 42 -180 32 -236C14 -246 -10 -246 -26 -236Z`, Y,
      [['M-80 -60C-50 -120 -40 -190 -30 -250H-10C-16 -190 -14 -120 -30 -40H-90Z', Yd], ['M-8 -150C-4 -120 -10 -90 -8 -40H2L6 -150Z', Yd], ['M36 -240C44 -180 48 -130 64 -80L50 -66C42 -130 36 -180 30 -236Z', Yl]], 3.4);
    cel('M0 -238L24 -237C27 -200 26 -175 25 -158L4 -158C4 -190 2 -215 0 -238Z', '#f3e4c8', [['M-4 -240H10V-150H-4Z', '#b89aa0']], 2.5);
    cel(`M4 -148H25C29 -120 33 -95 ${36 + s} -66C${24 + s} -68 ${8 + s} -62 ${-4 + s} -72C2 -100 4 -120 4 -148Z`, T, [['M0 -150H14C14 -120 14 -90 12 -60H-20Z', Td]], 2.5);
    cel('M2 -160H27V-147H2Z', '#6a3038', [], 2.5); cel('M10 -162H20V-145H10Z', '#ffd35a', [], 2);
    line('M-30 -118C-22 -114 -16 -114 -10 -116', 2.6);
    const swing = Math.sin(ph) * 30 * w;
    arm(-17, -219, h.arms[0] + swing, h.arms[1] + swing * 1.1, h.handB || 'fist', true);
    cel('M-4 -264L17 -262L19 -238L11 -226L-1 -238Z', Sd, [['M12 -260H24V-228H12Z', Sk]], 2.5);
    cel('M-22 -238C-32 -258 -18 -268 -8 -258L6 -234L-2 -210Z', Y, [['M-34 -270H-14L-4 -200H-30Z', Yd]]);
    cel('M32 -238C40 -254 32 -262 26 -256L18 -234L25 -210Z', Y, [['M30 -262C40 -258 36 -244 28 -222L34 -222L44 -260Z', Yl]]);
    at(6, -250, h.tilt, () => at(-6, 250 + Math.sin(ph * 2 + .8) * 1.5 * w, 0, () => heroHead(h)));
    arm(25, -218, h.arms[2] - swing, h.arms[3] - swing * 1.1, h.handF || 'fist', false);
    g.restore(); g.restore();
  }

  const A = '#4f9a94', Ad = '#2c5872', Add = '#2a3560', Al = '#ffc27a', C = '#c8763e', Cd = '#7a3a3a';
  const rivet = (x, y, r, k, d) => { for (const [a, b, q, c] of [[.25, .3, 1.2, '#1c1024'], [0, 0, 1, d], [-.25, -.3, .55, k]]) { g.fillStyle = c; g.beginPath(); g.arc(x + r * a, y + r * b, r * q, 0, 7); g.fill(); } };
  function hose(x0, y0, cx, cy, x1, y1) {
    const p = new Path2D(`M${x0} ${y0}C${cx} ${cy - 12} ${cx + (x1 - x0) * .35} ${cy + 40} ${x1} ${y1}`);
    line(p, 29); line(p, 22, '#8a5a5c');
    g.save(); g.setLineDash([5, 9]); g.lineCap = 'butt'; line(p, 22, '#4a2c4c'); g.restore();
    at(-5, -3, 0, () => line(p, 3, '#f0a868'));
  }
  const claw = (x, y, r, m, open) => at(x, y, r, () => { g.scale(m, 1); cel(`M-20 -4C-10 -14 12 -14 20 -2C30 18 ${26 + open} 38 ${14 + open} 54C6 50 ${6 + open * .5} 40 8 28C0 22 -10 24 -14 32C${-12 - open * .5} 44 ${-16 - open} 56 ${-26 - open} 58C-34 38 -32 14 -20 -4Z`, C, [['M2 -24H60V76H2Z', '#8a4438'], ['M-24 4C-20 -6 -8 -8 -2 -7L-4 -2C-12 -2 -16 2 -20 12Z', '#ffd890']]); });

  function robot(ctx, r) {
    g = ctx; g.save(); g.translate(r.x, r.y); g.lineCap = g.lineJoin = 'round';
    g.fillStyle = 'rgba(38,14,50,.55)'; g.beginPath(); g.ellipse(-26, 6, 150, 24, .03, 0, 7); g.fill();
    g.scale(1.03, 1.03); g.translate(r.shake, 0);
    const b = r.bob, lift = r.arms;
    hose(92, -252 + b, 150, -252 + b - lift * 10, 160 + lift * 22, -140 + b - lift * 60); claw(160 + lift * 22, -128 + b - lift * 62, -lift * .9, -1, r.claw);
    for (const m of [-1, 1]) at(m > 0 ? 52 : -46, 0, 0, () => {
      cel('M-26 -112C-38 -80 -34 -50 -28 -24L24 -24C28 -54 26 -84 20 -112Z', m > 0 ? Ad : A, [['M4 -120H60V0H4Z', m > 0 ? Add : Ad], ['M-40 -72C-10 -64 10 -64 40 -72V-62C10 -54 -10 -54 -40 -62Z', '#24304e']]);
      cel('M-52 4C-58 -22 -34 -38 -2 -38C32 -38 52 -20 50 4C20 9 -20 9 -52 4Z', C, [['M8 -50H70V20H-10C14 0 14 -20 8 -50Z', Cd], ['M-46 -6C-46 -22 -28 -32 -10 -32L-10 -27C-26 -26 -38 -18 -40 -6Z', '#ffd08a']]);
    });
    g.translate(0, b);
    cel('M-70 -290C-106 -250 -132 -190 -116 -140C-100 -100 -50 -84 4 -86C62 -86 110 -104 120 -146C132 -196 102 -256 74 -290C40 -306 -36 -306 -70 -290Z', A,
      [['M30 -310C62 -240 70 -150 -30 -80H140V-310Z', Ad], ['M84 -290C116 -220 110 -130 40 -80H150V-290Z', Add], ['M-76 -286C-112 -240 -130 -180 -112 -134L-102 -138C-114 -180 -98 -236 -64 -284Z', Al], ['M-140 -122C-60 -96 60 -96 140 -128L140 -120C60 -86 -60 -86 -140 -112Z', 'rgba(30,20,60,.5)']], 4);
    line('M-96 -248C-40 -232 50 -232 100 -250', 2.5, 'rgba(42,19,38,.8)');
    [-80, -48, -14, 22, 56, 84].forEach(x => rivet(x, -256 + 13 * Math.cos(x / 62) - 4, 4, '#ffe0a0', '#24405a'));
    cel('M-62 -178C-62 -206 -40 -222 -12 -222C18 -222 38 -204 38 -176C38 -148 16 -130 -14 -130C-42 -130 -62 -150 -62 -178Z', C, [['M0 -230H60V-110H-30C10 -140 14 -180 0 -230Z', '#8a4438'], ['M-56 -176C-56 -200 -38 -215 -16 -216L-16 -211C-34 -209 -49 -196 -50 -176Z', '#ffd890']], 3.5);
    cel('M-46 -177C-46 -196 -30 -207 -12 -207C8 -207 24 -194 24 -176C24 -157 8 -145 -13 -145C-32 -145 -46 -158 -46 -177Z', '#fbe6b4', [['M-50 -160C-20 -140 10 -146 30 -170V-130H-50Z', '#d8a878']]);
    line('M-36 -178L-31 -178M-28 -195L-25 -191M-11 -201V-196M6 -195L3 -190M14 -178L9 -178', 2.5);
    at(-11, -173, r.needle, () => line('M0 2L0 -22', 4, '#d8382e')); rivet(-11, -173, 4, '#fff', '#5a2028');
    // Side patch; it swings open to show the keyhole.
    cel('M60 -216H94V-180H60Z', '#24182e', [], 2.5); cel(ellipse(77, -201, 6, 6), '#ffd08a', [], 2); line('M77 -198V-188', 5, '#ffd08a');
    if (r.key) at(77, -200, r.keyTurn, () => { line('M0 0H-4', 8, '#ffd35a'); cel('M-4 -5C-22 -20 -26 -2 -14 0C-26 4 -20 20 -4 5L4 14C22 20 24 2 12 0C24 -4 18 -20 4 -14Z', '#ffd35a', [['M-30 2H30V30H-30Z', '#c07a2a']], 2.6); });
    at(98, -222, r.patch * 2.1, () => at(-98, 222, 0, () => {
      cel('M56 -222C72 -228 90 -224 98 -214C102 -200 102 -186 98 -174C84 -170 68 -172 58 -178C54 -192 52 -208 56 -222Z', '#8a5a5c', [['M78 -240H110V-160H78Z', '#54364e']], 2.5);
      line('M62 -214L66 -212M90 -208L94 -210M63 -186L67 -184M90 -184L94 -182', 3, '#ffd08a');
    }));
    hose(-88, -256, -150, -254 - lift * 10, -152 - lift * 20, -148 - lift * 50); claw(-152 - lift * 20, -136 - lift * 52, lift * .9, 1, r.claw);
    cel('M-60 -300C-20 -286 30 -286 64 -300L58 -318H-54Z', C, [['M10 -330H80V-280H10Z', Cd]]);
    at(0, -300, r.head, () => at(-14, 300 + r.headY, 0, () => {
      line('M24 -412C22 -430 36 -436 30 -454', 6);
      cel('M20 -458C20 -468 40 -470 42 -458C42 -446 22 -446 20 -458Z', r.light ? '#ff5a3a' : '#7a3442', [['M20 -470H30V-456H20Z', r.light ? '#ffd08a' : '#a8586a']], 2.5);
      cel('M-54 -314C-66 -372 -42 -412 6 -414C54 -414 76 -370 62 -314C32 -300 -26 -300 -54 -314Z', A, [['M16 -420C44 -380 40 -330 20 -290H90V-420Z', Ad], ['M52 -400C64 -370 60 -330 50 -290H90V-400Z', Add], ['M-52 -330C-58 -372 -40 -400 -8 -408L-6 -401C-34 -392 -48 -366 -44 -330Z', Al]], 4);
      line('M-56 -340C-20 -328 34 -328 66 -340', 2.5, 'rgba(42,19,38,.7)');
      cel('M-48 -366C-48 -386 -32 -398 -12 -398C10 -398 24 -384 24 -364C24 -344 8 -332 -14 -332C-34 -332 -48 -346 -48 -366Z', C, [['M0 -400H40V-320H-20C10 -340 10 -370 0 -400Z', Cd]], 3.5);
      const eye = P('M-39 -365C-39 -380 -27 -390 -12 -390C4 -390 15 -379 15 -364C15 -349 3 -340 -14 -340C-28 -340 -39 -350 -39 -365Z');
      fill(eye, '#fff0b8'); g.save(); g.clip(eye); fill('M-50 -354C-20 -336 0 -340 30 -362V-320H-50Z', '#ffb458');
      const px = -12 + r.lookX * 13, py = -364 + r.lookY * 8;
      cel(ellipse(px, py, 12, 12), '#e03a28', [], 2.5); fill(ellipse(px, py, 5.5, 5.5), '#2a0a18'); fill(ellipse(px - 3, py - 4, 2.6, 2.6), '#fff');
      const ly = -394 + 56 * (1 - r.lid);
      g.fillStyle = Ad; g.beginPath(); g.moveTo(-50, -400); g.lineTo(30, -400); g.lineTo(30, ly); g.quadraticCurveTo(-12, ly + 7 * (1 - r.lid), -50, ly); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.restore(); line(eye, 3);
      if (r.talk > .05) cel(`M-34 -319C-14 ${-314 - r.talk * 4} 14 ${-314 - r.talk * 4} 34 -319C20 ${-311 + r.talk * 10} -20 ${-311 + r.talk * 10} -34 -319Z`, '#ff9a3a', [], 2.6);
      line('M-34 -318C-14 -311 14 -311 34 -318M-22 -322V-309M-6 -320V-307M12 -320V-307', 2.6);
      if (r.lid > .1 && r.light) { g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(px, py, 0, px, py, 60); q.addColorStop(0, `rgba(255,106,64,${.35 * r.lid})`); q.addColorStop(1, 'rgba(255,106,64,0)'); g.fillStyle = q; g.fillRect(px - 60, py - 60, 120, 120); }
    }));
    g.restore();
  }

  const ICONS = {
    key() { cel('M-20 0C-20 -14 0 -14 2 -4H22V4H18V12H11V4H7V10H1V4C-2 14 -20 14 -20 0Z', '#ffd35a', [['M-24 2H30V20H-24Z', '#c07a2a']], 2.8); cel(ellipse(-9, 0, 4, 4.5), '#5a2838', [], 2); },
    eye() { line('M-15 0C-8 -11 8 -11 15 0C8 10 -8 10 -15 0Z', 3.4); fill(ellipse(0, 0, 5, 5), INK); },
    hand() { cel('M-9 12C-14 4 -14 -2 -12 -5C-9 -7 -7 -3 -6 -1L-6 -12C-5 -16 -1 -16 -1 -12L0 -14C1 -18 5 -17 5 -13L6 -11C8 -14 11 -12 11 -9L10 4C9 10 7 13 5 14Z', '#fbe6b4', [], 2.6); },
    mouth() { cel('M-15 -4C-10 -10 -4 -10 0 -7C4 -10 10 -10 15 -4C10 8 -10 8 -15 -4Z', '#d8382e', [], 2.8); line('M-14 -4C-6 -1 6 -1 14 -4', 2.4); },
  };
  function icon(ctx, name, x, y, s = 1) { g = ctx; g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(x, y); g.scale(s, s); ICONS[name](); g.restore(); }
  function plate(ctx, x, y, s, hot) { // brass disc behind icons
    g = ctx; g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(x, y); g.scale(s, s);
    cel('M-62 0C-62 -36 -34 -62 0 -61C36 -61 62 -34 61 1C61 36 34 61 0 61C-36 61 -61 36 -62 0Z', hot ? '#ffc65a' : '#e0963e', [['M-70 20C-30 50 40 44 70 -10V70H-70Z', '#a85530'], ['M-54 -6C-52 -34 -28 -53 0 -53L0 -48C-26 -47 -46 -30 -48 -6Z', '#ffe6a0']], 4); g.restore();
  }
  function dial(ctx, x, y, s, hot) {
    plate(ctx, x, y, s); g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(x, y); g.scale(s, s);
    const seg = { eye: [-90, 30], mouth: [30, 150], hand: [150, 270] }[hot];
    if (seg) { g.fillStyle = 'rgba(255,240,170,.55)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 57, rad(seg[0]), rad(seg[1])); g.fill(); }
    line('M0 0L0 -58M0 0L52 28M0 0L-52 28', 3, '#6a2c30'); g.restore();
    icon(ctx, 'eye', x + 29 * s, y - 20 * s, s * (hot === 'eye' ? 1.25 : 1.05)); icon(ctx, 'hand', x - 29 * s, y - 20 * s, s * (hot === 'hand' ? 1.25 : 1.05)); icon(ctx, 'mouth', x, y + 34 * s, s * (hot === 'mouth' ? 1.25 : 1.05));
  }
  return { hero, robot, icon, plate, dial, STRIDE, INK };
})();
