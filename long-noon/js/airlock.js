// Scene 1: the airlock hall. All story text and puzzle logic for the scene lives here.
const Airlock = (() => {
  const G = Game, me = t => G.say('hero', t), bot = t => G.say('robot', t);
  const r = { x: 1026, y: 640, lid: 0, lookX: -.6, lookY: 0, head: .1, headY: 6, needle: .9, light: false, shake: 0, bob: 0, arms: 0, claw: 0, talk: 0, patch: 0, key: false, keyTurn: 0 };
  let peek = null, jolt = 0, spin = false, wave = 0, t = 0, waking = false;
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  const talkToRobot = async () => {
    const f = G.flags;
    for (;;) {
      const opts = [['Why were you pretending to be off?', 'why'], ['Who hid your key?', 'who']];
      if (f.why) opts.push(['What did you see?', 'saw']);
      opts.push(["That's all for now.", 'bye']);
      const pick = opts[await G.ask(opts.map(o => o[0]))][1];
      if (pick === 'bye') { await me('Stay switched on. I may have more questions.'); await bot('I WILL PENCIL YOU IN.'); break; }
      await me(opts.find(o => o[1] === pick)[0]);
      if (pick === 'why') { await bot('ROBOTS THAT SEE THINGS GET SWITCHED OFF.'); await bot('I WAS SAVING EVERYONE THE TROUBLE.'); f.why = true; }
      if (pick === 'who') { await bot('CHIEF ENGINEER OKAFOR. FOR SAFETY.'); G.pose('think'); await me('Whose safety?'); await bot('THE CHIEF ENGINEER DID NOT SAY.'); G.pose(); f.who = true; }
      if (pick === 'saw') {
        await bot('EVERY NIGHT, SOMEONE WALKS TO THE OLD MINE.'); await me('The mine is closed. The door is sealed.');
        await bot('YES. THEY KNOCK.'); await G.wait(.5); r.arms = 0; wave = 1; await bot('LAST NIGHT, SOMETHING KNOCKED BACK.'); wave = 0;
        G.pose('startle'); await G.wait(1.1); G.pose();
        const first = !f.saw; f.saw = true; G.save();
        if (first) { await G.showCard('To be continued', 'That is the end of the first scene. You can keep looking around, or start again with the round arrow.'); break; }
      }
    }
  };

  const scene = {
    src: 'img/airlock.webp', walk: { x0: 285, x1: 850, y0: 598, y1: 690 }, start: { x: 420, y: 655 },
    speakers: { robot: { x: 1010, y: 128, k: '#8ff0e0' } },
    items: { key: { name: 'brass key', look: () => me("A brass winding key, stamped with a 6. Somebody didn't want it found.") } },
    noUse: async () => { G.pose('shrug'); await me("That doesn't need winding up."); },
    spots: [
      { name: 'Robot', tag: [1010, 330], area: [[925, 205], [1100, 205], [1110, 320], [1240, 380], [1225, 560], [1160, 655], [900, 655], [840, 550], [850, 380], [940, 330]], stand: [790, 662], faceX: 1026,
        async eye() {
          if (G.flags.awake) { await me('Robot Six. Awake, and already tired of me.'); return; }
          G.pose('think'); await me('Robot Six. The switch says off. The dial on its belly says otherwise.'); G.pose(); await me("There's a loose patch on its side, too.");
        },
        async hand() {
          if (G.flags.awake) { G.pose('reach'); await G.wait(.4); jolt = .5; await bot('PLEASE DO NOT POKE THE WITNESS.'); return; }
          G.pose('reach'); await G.wait(.45); r.patchTo = 1; await G.wait(.5); await me('A keyhole, under the patch.'); G.pose(); G.flags.patch = true;
          await me(G.has('key') ? 'And I happen to have a key.' : 'Now, who winds up a robot and then hides the key?');
        },
        async mouth() {
          if (G.flags.awake) { await talkToRobot(); return; }
          await me('Hello? Anyone in there?'); await G.wait(.7); G.face(-1); peek = 1; await me('Nothing. Not even a hum.'); await G.wait(.3);
          G.face(1); peek = 0; await G.wait(.6); G.pose('think'); await me('Hmm.');
        },
        use: { async key() {
          G.pose('reach'); r.patchTo = 1; await G.wait(.55); r.key = true; G.take('key'); G.pose('point'); waking = true; spin = true; jolt = 1.3; await G.wait(1.3);
          spin = false; r.light = true; G.flags.awake = true; G.pose('startle'); jolt = .5; await G.wait(.9); waking = false; r.key = false; r.patchTo = 0;
          await bot('FINE. I WAS AWAKE THE WHOLE TIME.'); G.pose('point'); await me('I knew it! I saw you peeking.'); G.pose(); await bot('YOU WALK VERY LOUDLY, INSPECTOR.'); await talkToRobot();
        } } },
      { name: 'Space suit', tag: [140, 390], area: rect(56, 190, 172, 400), stand: [300, 640], faceX: 140,
        async eye() { await me('A sun suit, for walks on the hot side.'); await me(G.flags.gotKey ? "The name on the collar says 'Okafor'." : "The name on the collar says 'Okafor'. There's a lump in the left glove."); },
        async hand() {
          G.pose('reach'); await G.wait(.6);
          if (G.flags.gotKey) { G.pose('shrug'); await me('Just a glove full of glove now.'); return; }
          G.flags.gotKey = true; G.give('key'); await me('A brass key! What an odd thing to keep in a glove.');
        },
        async mouth() { await me('Excuse me?'); await G.wait(.5); G.pose('shrug'); await me('Empty. I always check.'); } },
      { name: 'Old mine', tag: [550, 370], area: [[512, 295], [585, 295], [615, 442], [505, 442]], stand: [430, 604], faceX: 560,
        async eye() { G.pose('point'); await me('The old mine. Closed for years, says the station log.'); G.pose('think'); await me('The log says a lot of things.'); },
        async hand() { G.pose('shrug'); await me("It's two miles away. My arms are only average."); },
        async mouth() { await me('It keeps its secrets. For now.'); } },
      { name: 'Sun', tag: [690, 330], area: [[400, 150], [560, 65], [760, 70], [885, 200], [890, 330], [820, 440], [480, 440], [390, 330]], stand: [660, 600], faceX: 720,
        async eye() { await me('Sunrise takes days on Mercury.'); await me('Nothing else here is that patient.'); },
        async hand() { G.pose('reach'); await G.wait(.4); await me("The glass is warm. Let's not lean on it."); },
        async mouth() { await me('Good morning!'); G.pose('shrug'); await me("It's a safe guess. It's always morning."); } },
      { name: 'Screen', tag: [1192, 250], area: rect(1122, 186, 140, 126), stand: [850, 640], faceX: 1192,
        async eye() { G.pose('point'); await me("A pulse. The label says 'Robot 6'."); G.pose('think'); await me(G.flags.awake ? 'Much livelier now.' : 'Do switched-off robots usually have a pulse?'); },
        async hand() { G.pose('shrug'); await me("The robot's in the way."); },
        async mouth() { await me('Beep to you too.'); } },
      { name: 'Barrel', tag: [1240, 620], area: rect(1185, 556, 95, 164), stand: [850, 688], faceX: 1230,
        async eye() { await me('Coolant. Somebody cut the seal, then glued it back on.'); },
        async hand() { G.pose('shrug'); await me('Stuck fast. Good glue, bad manners.'); },
        async mouth() { await me("I've had worse conversations with people."); } },
    ],
    enter() {
      Object.assign(r, { lid: 0, light: !!G.flags.awake, patch: 0, patchTo: 0, key: false, keyTurn: 0, arms: 0, head: .1 }); peek = null; spin = waking = false; jolt = wave = 0;
      if (!G.flags.intro) G.script(async () => {
        await G.wait(1.1); await me('Twilight Station. Eleven breakdowns in nine days.'); G.pose('think'); await me('And nobody saw a thing.');
        G.face(-1); G.pose(); peek = 1; await G.wait(1.2); G.face(1); peek = 0; await G.wait(.5); G.pose('point'); await me('That robot was switched off an hour ago.'); peek = null; G.flags.intro = true;
      });
    },
    update(dt) {
      t += dt; const f = G.flags, h = G.hero, on = f.awake, e = G.ease;
      // The robot plays dead, but peeks whenever the inspector looks away.
      const open = on ? 1 : waking ? .3 : peek !== null ? peek : h.face < 0 && !G.busy ? .85 : 0;
      const blink = on && (t % 4.3) < .14 ? 0 : 1; r.lid = e(r.lid, Math.min(open, blink), open > r.lid && !on ? 5 : 28, dt);
      r.lookX = e(r.lookX, G.clamp((h.x - r.x) / 420, -1, 1), 8, dt); r.lookY = e(r.lookY, .25, 6, dt);
      const talking = G.speech && G.speech.who === 'robot' && G.speech.t < G.speech.len - .4;
      r.talk = e(r.talk, talking ? .35 + .65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3)) : 0, 24, dt);
      r.head = e(r.head, on ? Math.sin(t * .9) * .02 - .05 + (talking ? Math.sin(t * 6) * .025 : 0) : .1 - r.lid * .07, 7, dt); r.headY = e(r.headY, on ? 0 : 6 - r.lid * 4, 8, dt);
      jolt = Math.max(0, jolt - dt); r.shake = jolt > 0 ? Math.sin(t * 70) * 4 * Math.min(1, jolt * 2) : 0; r.bob = on ? Math.sin(t * 1.7) * 1.6 : 0;
      r.arms = e(r.arms, wave ? .9 + Math.sin(t * 9) * .15 : talking ? .22 : jolt > 0 && on ? .6 : 0, 8, dt); r.claw = e(r.claw, talking || wave ? 5 : 0, 8, dt);
      r.needle = spin ? r.needle + dt * 14 : e(r.needle, on ? Math.sin(t * 2.2) * .25 + .2 : .9 + Math.sin(t * 3) * .05, 6, dt); if (!spin) r.needle %= Math.PI * 2;
      r.patch = e(r.patch, r.patchTo || 0, 9, dt); if (spin) r.keyTurn += dt * 9;
    },
    drawBack(c, time, calm) {
      const q = calm ? 0 : Math.sin(time * 1.3) * .5 + Math.sin(time * 2.9) * .3; c.save(); c.globalCompositeOperation = 'screen';
      const s = c.createRadialGradient(618, 420, 40, 618, 420, 300); s.addColorStop(0, `rgba(255,190,90,${.16 + q * .06})`); s.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = s; c.fillRect(318, 120, 600, 600); c.restore();
      c.save(); c.beginPath(); c.rect(1146, 214, 92, 72); c.clip(); c.lineCap = c.lineJoin = 'round'; c.beginPath();
      const rate = r.light ? 1.5 : .55; for (let i = 0; i <= 88; i += 2) { const p = (((i / 88 - time * rate * .5) % 1) + 1) % 1, k = Math.exp(-(((p - .45) / .035) ** 2)) * 26 - Math.exp(-(((p - .54) / .035) ** 2)) * 20; c.lineTo(1148 + i, 252 - k); }
      c.strokeStyle = 'rgba(125,255,208,.3)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#7dffd0'; c.lineWidth = 3.5; c.stroke(); c.restore();
    },
    drawActors(c) { Art.robot(c, r); },
    drawFront(c, time, calm) { // dust in the sunbeam
      if (calm) return; for (let i = 0; i < 26; i++) { const a = i * 2.399, y = 690 - ((time * (6 + i % 5 * 2) + i * 47) % 420), x = 640 + Math.sin(a) * 260 + Math.sin(time * .4 + a) * 22; c.fillStyle = `rgba(255,226,160,${.28 * Math.sin((690 - y) / 420 * Math.PI)})`; c.beginPath(); c.arc(x, y, 1.2 + i % 3 * .6, 0, 7); c.fill(); }
    },
    robot: r,
  };
  return scene;
})();
Game.start(Airlock);
