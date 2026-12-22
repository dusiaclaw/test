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
    for (const [k, type, f, q] of [['rain', 'highpass', 2600, .3], ['wind', 'bandpass', 420, 1.6]]) {
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(); amb[k] = g;
      if (k === 'wind') { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = .13; a.gain.value = 180; o.connect(a).connect(fl.frequency); o.start(); }
    }
  }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function tone(f, d = .2, type = 'triangle', v = .2, at = 0, to) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, .008, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .1); }
  function hiss(d = .2, f = 3000, type = 'bandpass', v = .3, at = 0, to, q = .8) { const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, .006, v, d); s.connect(fl).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); }
  const N = { c: 261.6, d: 293.7, e: 329.6, g: 392, a: 440, C: 523.3, D: 587.3, E: 659.3, G: 784 };
  const S = {
    tap: () => hiss(.05, 1800, 'bandpass', .25), pick: () => { hiss(.07, 1200, 'bandpass', .25); tone(N.g, .06, 'sine', .06); },
    lay: () => { hiss(.09, 500, 'lowpass', .7); tone(110, .09, 'sine', .2); },
    strike: () => { hiss(.28, 2200, 'bandpass', .55, 0, 7000); for (let i = 0; i < 5; i++) hiss(.03, 5000, 'highpass', .2, .2 + i * .05 * Math.random()); },
    up: () => { tone(N.C, .13, 'triangle', .14); tone(N.E, .16, 'triangle', .12, .05); }, down: () => tone(196, .22, 'triangle', .22, 0, 110),
    move: () => hiss(.35, 500, 'bandpass', .5, 0, 1800, 2), freeze: () => { [2093, 2637, 3136].forEach((f, i) => tone(f, .35, 'sine', .07, i * .05)); }, block: () => tone(150, .12, 'square', .07),
    kill: () => { hiss(.35, 1800, 'lowpass', .8, 0, 120); tone(90, .3, 'sawtooth', .15, 0, 40); }, thunder: () => { hiss(1.3, 900, 'lowpass', 1.1, 0, 60); hiss(.12, 4000, 'highpass', .4); },
    phen: () => ['c', 'e', 'g', 'C', 'E'].forEach((n, i) => tone(N[n], .4, 'triangle', .11, i * .06)), find: () => ['g', 'C', 'E', 'G', 'E', 'G'].forEach((n, i) => tone(N[n], .4, 'triangle', .13, i * .1)),
    draw: () => hiss(.1, 3000, 'bandpass', .2, 0, 1500), coin: () => { tone(1318, .07, 'square', .05); tone(1760, .22, 'square', .05, .06); },
    place: () => { tone(N.c, .5, 'sine', .12); tone(N.g, .5, 'sine', .1, .08); }, drawer: () => hiss(.4, 700, 'bandpass', .5, 0, 1500, 1.2),
    raise: () => { tone(N.g, .15, 'sawtooth', .07); tone(N.C, .15, 'sawtooth', .07, .12); tone(N.G, .4, 'sawtooth', .08, .24); },
    win: () => ['g', 'g', 'C', 'E', 'D', 'C', 'E', 'G'].forEach((n, i) => { tone(N[n], .28, 'triangle', .16, i * .13); tone(N[n] / 2, .28, 'sine', .1, i * .13); }),
    lose: () => ['e', 'd', 'c'].forEach((n, i) => tone(N[n] / 2, .5, 'triangle', .2, i * .26)), legend: () => { S.thunder(); ['c', 'g', 'C', 'G'].forEach((n, i) => tone(N[n], 1.2, 'triangle', .13, .2 + i * .12)); },
  };
  TB.sfx = (k) => { if (!on()) return; boot(); if (ac && S[k]) try { S[k](); } catch (e) { /* never let sound break a match */ } };
  TB.ambience = (rain = 0, wind = 0) => { if (!ac) return; const k = TB.store.set.ambience === 'on' && on() ? 1 : 0, t = ac.currentTime; amb.rain.gain.setTargetAtTime(rain * .05 * k, t, 1.2); amb.wind.gain.setTargetAtTime(wind * .16 * k, t, 1.2); };
  addEventListener('pointerdown', () => { if (on()) boot(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
})();
