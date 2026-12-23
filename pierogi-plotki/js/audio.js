// All sound is synthesised: no files to load.
(function () {
  const TB = window.TB; let ac, out, noise, amb = {};
  const on = () => TB.store.set.sound === 'on';
  function boot() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ac = new C(); } catch (e) { return; }
    out = ac.createDynamicsCompressor(); const v = ac.createGain(); v.gain.value = .5; out.connect(v).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), a = ac.createGain(); w.buffer = noise; w.loop = true; fl.type = 'bandpass'; fl.frequency.value = 420; fl.Q.value = 1.6; g.gain.value = 0; w.connect(fl).connect(g).connect(out); w.start(); amb.wind = g; o.frequency.value = .13; a.gain.value = 180; o.connect(a).connect(fl.frequency); o.start();
    // crickets: a high tone chopped fast, in chirps
    const c = ac.createOscillator(), chop = ac.createGain(), chirp = ac.createGain(), cg = ac.createGain(), l1 = ac.createOscillator(), l2 = ac.createOscillator(), d1 = ac.createGain(), d2 = ac.createGain();
    c.frequency.value = 4300; chop.gain.value = .5; chirp.gain.value = .3; cg.gain.value = 0; l1.type = 'square'; l1.frequency.value = 31; d1.gain.value = .5; l2.frequency.value = .9; d2.gain.value = .3; l1.connect(d1).connect(chop.gain); l2.connect(d2).connect(chirp.gain); c.connect(chop).connect(chirp).connect(cg).connect(out); c.start(); l1.start(); l2.start(); amb.crickets = cg;
  }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function tone(f, d = .2, type = 'triangle', v = .2, at = 0, to) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, .008, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .1); }
  function hiss(d = .2, f = 3000, type = 'bandpass', v = .3, at = 0, to, q = .8) { const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, .006, v, d); s.connect(fl).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); }
  const N = { c: 261.6, d: 293.7, e: 329.6, g: 392, a: 440, C: 523.3, D: 587.3, E: 659.3, G: 784 };
  const S = {
    tap: () => hiss(.05, 1800, 'bandpass', .25), pick: () => { hiss(.07, 1200, 'bandpass', .25); tone(N.g, .06, 'sine', .06); },
    lay: () => { hiss(.09, 500, 'lowpass', .7); tone(110, .09, 'sine', .2); },
    strike: () => { hiss(.05, 3200, 'bandpass', .7); hiss(.04, 1800, 'bandpass', .5, .045); tone(320, .05, 'sine', .12, 0, 140); }, // an egg cracks, a card snaps
    bark: () => [0, .19].forEach(d => { tone(520, .11, 'sawtooth', .16, d, 210); hiss(.08, 1100, 'bandpass', .35, d); }),
    bell: () => [1, 2.4, 3, 4.5].forEach((m, i) => tone(196 * m, 1.6 / (i + 1), 'sine', .16 / (i + 1))),
    drum: () => { tone(120, .3, 'sine', .5, 0, 45); hiss(.06, 900, 'lowpass', .5); },
    up: () => { tone(N.C, .13, 'triangle', .14); tone(N.E, .16, 'triangle', .12, .05); }, down: () => tone(196, .22, 'triangle', .22, 0, 110),
    move: () => hiss(.35, 500, 'bandpass', .5, 0, 1800, 2), freeze: () => hiss(.45, 4200, 'bandpass', .3, 0, 5200, .6), block: () => tone(150, .12, 'square', .07),
    kill: () => { hiss(.35, 1800, 'lowpass', .8, 0, 120); tone(90, .3, 'sawtooth', .15, 0, 40); },
    phen: () => ['c', 'e', 'g', 'C', 'E'].forEach((n, i) => tone(N[n], .4, 'triangle', .11, i * .06)), find: () => ['g', 'C', 'E', 'G', 'E', 'G'].forEach((n, i) => tone(N[n], .4, 'triangle', .13, i * .1)),
    draw: () => hiss(.1, 3000, 'bandpass', .2, 0, 1500), coin: () => { tone(1318, .07, 'square', .05); tone(1760, .22, 'square', .05, .06); },
    place: () => { tone(N.c, .5, 'sine', .12); tone(N.g, .5, 'sine', .1, .08); }, drawer: () => hiss(.4, 700, 'bandpass', .5, 0, 1500, 1.2),
    raise: () => { tone(N.g, .15, 'sawtooth', .07); tone(N.C, .15, 'sawtooth', .07, .12); tone(N.G, .4, 'sawtooth', .08, .24); },
    win: () => ['g', 'g', 'C', 'E', 'D', 'C', 'E', 'G'].forEach((n, i) => { tone(N[n], .28, 'triangle', .16, i * .13); tone(N[n] / 2, .28, 'sine', .1, i * .13); }),
    lose: () => ['e', 'd', 'c'].forEach((n, i) => tone(N[n] / 2, .5, 'triangle', .2, i * .26)), legend: () => { S.bell(); S.drum(); ['c', 'g', 'C', 'G'].forEach((n, i) => tone(N[n], 1.2, 'triangle', .13, .2 + i * .12)); },
  };
  TB.sfx = (k) => { if (!on()) return; boot(); if (ac && S[k]) try { S[k](); } catch (e) { /* never let sound break a game */ } };
  TB.ambience = (crickets = 0, wind = 0) => { if (!ac) return; const k = TB.store.set.ambience === 'on' && on() ? 1 : 0, t = ac.currentTime; amb.crickets.gain.setTargetAtTime(crickets * .012 * k, t, 1.2); amb.wind.gain.setTargetAtTime(wind * .1 * k, t, 1.2); };
  addEventListener('pointerdown', () => { if (on()) boot(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
})();
