// 8x14 pixel-art players (and wider lying poses), palette swapped per kit. Zero allocation per frame.
import { put, putA, pack, hex32 } from './pitch.js';
import { worldToScreen } from './camera.js';
import { kitAt } from './kits.js';

const TOP = ["..hhh...", ".hhhhh..", ".hssss..", "..sss...", ".djjjd..", "djjjjjd.", "sdjjjds.", "..jjj..."];
const DEFS = {
  stand: TOP.concat(["..www...", "..w.w...", "..s.s...", "..k.k...", "..k.k...", ".bb.bb.."]),
  runA: TOP.concat(["..www...", ".ww.ww..", ".s...s..", ".k...k..", "k.....k.", "bb....bb"]),
  runB: TOP.concat(["..www...", "..w.w...", ".s...s..", ".k...k..", ".k...k..", ".bb..bb."]),
  runC: TOP.concat(["..www...", "..ww.w..", "..s..s..", ".k...k..", "..k..k..", ".bb.bb.."]),
  kick: TOP.concat(["..wwww..", "..w..ww.", "..s...ss", "..k....k", "..k.....", ".bb....."]),
  up: ["s.....s.", "j.hhh.j.", "jhhhhhj.", "jhssssj.", ".jsssj..", ".djjjd..", ".djjjd..", "..jjj...", "..www...", "..w.w...", "..s.s...", "..k.k...", "..k.k...", ".bb.bb.."],
  dive: ["........hhh.", ".....jjjhsss", "bkkwwjjjjjss", "bkkwwdddd..."],
  down: [".......hhh..", "bkkwwjjjhsss", "bkkwwddddss."],
};
const CODE = { '.': 0, h: 1, s: 2, j: 3, d: 4, w: 5, k: 6, b: 7 };
export const FRAMES = {};
for (const k in DEFS) {
  const rows = DEFS[k], h = rows.length, w = rows[0].length, data = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = CODE[rows[y][x]];
  FRAMES[k] = { w, h, data, lift: k === 'dive' ? 4 : 0 };
}
const RUN = [FRAMES.runA, FRAMES.runB, FRAMES.runC, FRAMES.runB];

const HAIR = ['#3a2614', '#d8a838', '#141414', '#7a3b16', '#a8501e', '#cfcfcf'].map(hex32);
const SKIN = ['#f1c39b', '#c68a5a', '#8a5a3a', '#e8b08a', '#d9a577'].map(hex32);
const BOOT = hex32('#151515');

// Fill pal (Uint32Array(8)) for a player. gk: use keeper shirt.
export function makePalette(pal, kitIdx, gk, playerIdx) {
  const k = kitAt(kitIdx);
  pal[0] = 0;
  pal[1] = HAIR[(playerIdx * 7 + 3) % HAIR.length];
  pal[2] = SKIN[(playerIdx * 3 + 1) % SKIN.length];
  pal[3] = hex32(gk ? k.gkShirt : k.shirt);
  pal[4] = hex32(gk ? k.gkShade : k.shade);
  pal[5] = hex32(k.shorts);
  pal[6] = hex32(k.socks);
  pal[7] = BOOT;
}

// Pick the frame for an animation state.
export function frameFor(anim, animTime, speed) {
  switch (anim) {
    case 'run': {
      const rate = Math.max(7, Math.min(16, 6 + speed * 1.3));
      return RUN[Math.floor(animTime * rate) & 3];
    }
    case 'kick': return FRAMES.kick;
    case 'throw': case 'up': return FRAMES.up;
    case 'dive': return FRAMES.dive;
    case 'down': return FRAMES.down;
    default: return FRAMES.stand;
  }
}

// sx, sy = ground point (feet) in world-canvas pixels.
export function drawPlayer(buf, sx, sy, fr, pal, mirror, anim, animTime) {
  const BK = 0xff000000;
  const sw = fr.w > 8 ? 6 : 3;
  for (let i = -sw; i <= sw; i++) {
    putA(buf, sx + i + 1, sy, BK, 0.3);
    if (Math.abs(i) < sw) putA(buf, sx + i + 1, sy + 1, BK, 0.2);
  }
  let oy = fr.lift;
  if (anim === 'up' && (Math.floor(animTime * 6) & 1)) oy += 1; // celebration hop
  const w = fr.w, h = fr.h, d = fr.data, x0 = sx - (w >> 1), y0 = sy - h + 1 - oy;
  for (let ry = 0; ry < h; ry++) {
    const yy = y0 + ry;
    for (let rx = 0; rx < w; rx++) {
      const c = d[ry * w + rx];
      if (c === 0) continue;
      put(buf, mirror ? x0 + (w - 1 - rx) : x0 + rx, yy, pal[c]);
    }
  }
}

const WHITE = hex32('#ffffff'), DARK = hex32('#222222'), GREY = hex32('#aaaaaa');
const BALL = [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [1, -1], [-1, 1]];
const tmp = [0, 0], tmp2 = [0, 0];
export function drawBall(buf, cam, bx, by, bz) {
  const g = worldToScreen(cam, bx, by, 0, tmp), gx = g[0], gy = g[1];
  const sa = 0.4 * Math.max(0.35, 1 - bz * 0.12);
  const sw = bz > 2.5 ? 2 : 1;
  for (let i = -sw; i <= sw; i++) putA(buf, gx + i, gy, 0xff000000, sa);
  const b = worldToScreen(cam, bx, by, bz + 0.25, tmp2), x = b[0], y = b[1];
  for (let i = 0; i < BALL.length; i++) put(buf, x + BALL[i][0], y + BALL[i][1], WHITE);
  put(buf, x, y, DARK); put(buf, x + 1, y + 1, GREY);
}
