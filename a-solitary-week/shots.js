// shots.js: the fifteen shots. Each takes absolute time t; characters move on twos, props breathe on the beat.
import * as T from './toon.js';
import { clamp, lerp, seg, ss, eo, back, spring, TAU, hash } from '/core/lib.js';
import { P, pieEye, brow, mouth, glove, ribbon, shoe } from './parts.js';
import * as C from './cast.js';
import { drawBG, camBase } from './bg.js';
import * as R from './rooms.js';
import { BEAT, SHOTS } from './story.js';
const { shape, stroke, ell, arc, spline, noodle, quad, push, pop, translate, rotate, scale, rr, rect, S } = T;
const { G, fl } = C;
const BG = {}; const bg = (k, f) => BG[k] || (BG[k] = f());
const st = id => SHOTS.find(s => s[1] === id)[0];
const two = t => Math.floor(t * 12 + 1e-6) / 12;
const br = (t, ph = 0) => Math.cos((two(t) / BEAT + ph) * TAU);
let sg; export const init = g => { sg = g; };
function cam(key, make, x = 540, y = 960, z = 1, squash = 0) { const c = { x, y, z }; drawBG(sg, bg(key, make), c, squash, 1300); T.BASE.splice(0, 6, ...camBase(c)); T.reset(); }
const flat = () => { T.BASE.splice(0, 6, 1, 0, 0, 1, 0, 0); T.reset(); };
const dark = (a, col = '8,8,10') => { const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${col},${a})`; g.fillRect(0, 0, 1080, 1920); };
const shadow = (x, y, rx, ry = rx * .16) => shape(ell(x, y, rx, ry), { fill: 'rgba(20,18,16,.32)', stroke: false, boil: 0 });

// The living-room window has a face in its arch
function windowGuy(x, y, k, o = {}) {
  push(); translate(x, y); scale(k * (1 - (o.sq || 0) * .5), k * (1 + (o.sq || 0)));
  const A = (r, h) => [...arc(0, -h + r, r, r, Math.PI, TAU, 24), [r, 0], [-r, 0]];
  shape(A(190, 620), { fill: P.light }); shape(A(152, 582).map(p => [p[0], Math.min(p[1], -34)]), { fill: P.pale, shade: () => { fl([[-150, -40], [-150, -210], [20, -470], [90, -470]], 'rgba(255,255,255,.6)'); fl(spline([[-160, -30], [-140, -120], [-80, -160], [-20, -110], [40, -150], [110, -120], [160, -30]], true, 6), 'rgba(20,18,16,.16)'); } });
  shape(rect(-8, -400, 16, 366), { fill: P.light, lw: S.lw * .8 }); shape(rect(-152, -330, 304, 18), { fill: P.light, lw: S.lw * .8 });
  C.face(0, -470, 66, { nose: true, mouth: { type: 'smile', w: .9 }, ...o.face });
  shape(rr(-214, -34, 428, 44, 8), { fill: P.light }); pop();
}
function capeBack(w = 1) { shape(spline([[-60 * w, -372], [-128 * w, -250], [-168 * w, -40], [-90, -20], [0, -34], [90, -20], [168 * w, -40], [128 * w, -250], [60 * w, -372]], true, 7), { fill: P.light, shade: () => { for (let i = -2; i <= 2; i++) fl([[i * 60 - 9, -380], [i * 60 + 9, -380], [i * 74 + 11, 0], [i * 74 - 11, 0]], 'rgba(20,18,16,.12)'); } }); }

// 1 ———— the pose
export function shotWindow(t) {
  const u = ss(seg(t, 0, 3.5)); cam('living_open', () => R.living('open'), lerp(540, 500, u), lerp(980, 1000, u), lerp(1, 1.07, u));
  const b = br(t); windowGuy(236, 1010, .98, { sq: .012 * b, face: { eyes: { lx: .7, ly: .2, lid: .42 + (b > .6 ? .04 : 0), lidCol: P.light }, brow: 'up' } });
  shadow(380, 1452, 300, 34); shadow(850, 1376, 190, 24);
  const tap = Math.sin(two(t) * TAU * 2) > 0 ? -.45 : 0;
  C.wife({ x: 880, y: 1376, k: 1.24, sq: .008 * b, armL: { x: -104, y: -246, bend: 30, hand: 'fist' }, armR: { x: 60, y: -216, bend: -58, hand: 'fist', ang: Math.PI * .8 }, footR: { x: 36, y: -14, ang: tap }, head: { turn: -.7, eyes: { lx: -.9, lid: .45 }, brow: 'flat' } });
  C.suitcase({ x: 736, y: 1384, k: 1.04, hh: 80, sq: -.014 * b, face: { eyes: { lx: -.6, ly: -.3 }, brow: 'up' } });
  C.armchair({ x: 400, y: 1450, k: 1.28, sq: .01 * b, face: { eyes: { lx: .2, ly: -.9, lid: .3, lidCol: G.body }, brow: 'flat', mouth: { type: 'flat', w: .8 } }, fx: 78, fy: -330 });
  C.man({ x: 372, y: 1440, k: 1.3, sq: .012 * b, hip: [0, -168], lean: -14, len: 172, crossed: true, footL: { x: 128, y: -96, bend: 60, dir: 1, ang: -.35 }, footR: { x: 62, y: -10, bend: 34, dir: 1 },
    armL: { x: -196, y: -330 + b * 6, bend: 44, hand: 'open', ang: -2.5, flip: true }, armR: { x: -60, y: -300, bend: -58, hand: 'grab', ang: -2.2, over: true, k: 1.05 },
    head: { turn: -.85, rot: .12 + .015 * b, brow: 'up', eyes: { lx: -.7, ly: -.6, lid: .38 }, mouth: { type: 'smile', w: 46 } } });
  C.pencil({ x: 326, y: 966, ang: Math.PI + .16, k: 1.04, flip: true, face: { s: 17, eyes: { type: 'wide', lx: .5 }, mouth: { type: 'o', w: .8, y: .8 } } });
  C.chairArms({ x: 400, y: 1450, k: 1.28 });
}
// 2 ———— noble profile, worried pencil
export function shotProfile(t) {
  const u = seg(t, 3.5, 7), z = lerp(1, 1.1, ss(u)); cam('glow', R.glow, 540, 960, z);
  const chew = Math.sin(two(t) * TAU * 2) > 0 ? 1 : 0, look = t > 4.9;
  C.man({ x: 700, y: 2230, k: 3.1, lean: -8, head: { turn: -.9, rot: .1 - chew * .012, brow: 'up', eyes: { lx: -.8, ly: -.7, lid: .4 }, mouth: { type: 'smile', w: 40 } }, armL: { x: -34, y: -284, bend: 66, hand: 'grab', ang: -.7, over: true }, armR: { x: 48, y: -284, bend: -66, hand: 'grab', ang: Math.PI + .7, over: true, flip: true } });
  push(); translate(590, 962); rotate(chew * .03);
  C.pencil({ x: 0, y: 0, ang: Math.PI + .2, k: 2.35, flip: true, face: { s: 21, brow: 'sad', eyes: { type: 'wide', lx: look ? 0 : -.8, ly: look ? .1 : 0 }, mouth: { type: chew ? 'wavy' : 'o', w: 1, y: .84 } } });
  pop();
  if (chew) C.sweatLines(560, 1000, 70, 110, 1.3, 2.4, 3, .9);
}
// 3 ———— alone at last
export function shotTitle(t) {
  cam('living_shut', () => R.living('shut')); const b = br(t), slam = t < 8.6, j = Math.abs(Math.sin(two(t - 8.5) * TAU));
  // the door, very shut
  push(); translate(850, 1290); shape(rect(-170, -760, 340, 760), { fill: P.light }); shape(rect(-132, -720, 264, 720), { fill: G.body }); for (const y of [-690, -330]) shape(rr(-104, y, 208, y < -400 ? 250 : 290, 6), { fill: G.bodyD, lw: S.lw * .8 }); C.face(0, -590, 50, { eyes: { lx: -.9, lid: .35, lidCol: G.bodyD }, brow: 'flat', mouth: { type: 'flat' } }); shape(ell(106, -390, 17, 17), { fill: P.pale }); pop();
  windowGuy(200, 1010, .9, { sq: .01 * b, face: { eyes: { lx: .95, ly: .3, lid: .3, lidCol: P.light }, brow: 'flat', mouth: { type: 'frown', w: .8 } } });
  C.lamp({ x: 726, y: 1360, h: 400, k: 1.05, sq: .012 * b, lean: -20, face: { eyes: { lx: -.9, ly: .3 }, brow: 'sad', mouth: { type: 'flat', w: .7 } } });
  C.armchair({ x: 160, y: 1430, k: 1.05, sq: .012 * -b, face: { eyes: { lx: .95, ly: -.2, lid: .3, lidCol: G.body }, brow: 'flat', mouth: { type: 'flat', w: .8 } } }); C.chairArms({ x: 160, y: 1430, k: 1.05 });
  shadow(430, 1462, 170 - j * 40, 26);
  C.man({ x: 430, y: 1450 - (slam ? 0 : j * 90), k: 1.28, sq: slam ? 0 : (j - .5) * .05, footL: { x: -60, y: -16 - j * 16, bend: -26 }, footR: { x: 62, y: -16 - j * 10, bend: 26 }, armL: { x: -126, y: -492, bend: 46, hand: 'fist' }, armR: { x: 126, y: -492, bend: -46, hand: 'fist' }, head: { turn: 0, brow: 'up', hair: 'end', eyes: { type: 'happy' }, mouth: { type: 'grin', w: 60 } } });
}
// 4 ———— from the ceiling
export function shotBlanket(t) {
  const u = ss(seg(t, 11, 13.8)); cam('above', R.above, 540, lerp(840, 872, u), lerp(1.28, .93, u)); const b = br(t), q = .008 * b;
  shape(rr(120, 520, 840, 1120, 46), { fill: P.dmid }); shape(rr(150, 560, 780, 1050, 40), { fill: P.pale });
  push(); translate(540, 560); shape(spline([[-440, 40], [-430, -110], [-250, -150], [0, -176], [250, -150], [430, -110], [440, 40], [0, 56]], true, 7), { fill: G.bodyD }); C.face(0, -76, 62, { eyes: { ly: .9, lid: .3, lidCol: G.bodyD }, brow: 'flat', mouth: { type: 'flat', w: .9 }, nose: true }); pop();
  for (const d of [-1, 1]) shape(spline([[540 + d * 200 - 178, 660], [540 + d * 200, 632], [540 + d * 200 + 178, 660], [540 + d * 200 + 186, 760], [540 + d * 200 + 170, 850], [540 + d * 200, 868], [540 + d * 200 - 170, 850], [540 + d * 200 - 186, 760]], true, 6), { fill: P.white });
  // limbs under the blanket
  for (const d of [-1, 1]) { shape(noodle([540 + d * 120, 1000], [540 + d * 440, 880 + b * 8], d * -30, 62, 58), { fill: P.pale }); glove(540 + d * 446, 878 + b * 8, d > 0 ? -.35 : Math.PI + .35, 'open', 1.9, { flip: d < 0 }); shape(noodle([540 + d * 120, 1450], [540 + d * 300, 1690], 0, 64, 60), { fill: P.pale }); shape(ell(540 + d * 312, 1722 - b * 5, 52, 62), { fill: P.white }); for (let i = 0; i < 4; i++) shape(ell(540 + d * 312 + (i - 1.5) * 25, 1784 - Math.abs(i - 1.5) * 5 - b * 5, 14, 15), { fill: P.white, lw: S.lw * .7 }); }
  // blanket
  const bl = spline([[540, 902], [300, 925], [96, 990], [150, 1180], [108, 1400], [128, 1600], [330, 1640], [540, 1560], [750, 1640], [952, 1600], [972, 1400], [930, 1180], [984, 990], [780, 925]].map(p => [540 + (p[0] - 540) * (1 + q), p[1] + q * 300]), true, 8);
  shape(bl, { fill: G.body, shade: () => { for (let i = -6; i < 7; i++) fl([[540 + i * 92 - 13, 880], [540 + i * 92 + 13, 880], [540 + i * 98 + 13, 1660], [540 + i * 98 - 13, 1660]], 'rgba(20,18,16,.13)'); for (let i = 0; i < 8; i++) fl(rect(60, 960 + i * 92, 960, 26), 'rgba(255,253,245,.16)'); } });
  shape(spline([[280, 930], [540, 896], [800, 930], [812, 984], [540, 962], [268, 984]], true, 7), { fill: P.pale });
  push(); translate(540, 790); scale(1.75 * (1 + q)); C.hisHead({ turn: 0, brow: 'up', eyes: { ly: -.2, lid: .5 }, mouth: { type: 'grin', w: 52 } }); pop();
}
// 5 ———— snooze: hits on 14.5, 15.0, 15.5, then eighth notes
export const HITS = [14.5, 15.0, 15.5, 16.0, 16.25, 16.5, 16.75, 17.0, 17.25];
export function shotSnooze(t) {
  const n = HITS.filter(h => t >= h).length, last = n ? HITS[n - 1] : -9, dt = t - last, night = n % 2 === 0;
  const punch = 1 + .07 * Math.exp(-dt * 9) + n * .008; cam(night ? 'nook_n' : 'nook_d', () => R.nook(night), 540, 1040, punch);
  // sun or moon watches through the window
  push(); translate(540, 740 + 10 * br(t)); if (!night) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .6; shape([[Math.cos(a - .12) * 116, Math.sin(a - .12) * 116], [Math.cos(a) * 158, Math.sin(a) * 158], [Math.cos(a + .12) * 116, Math.sin(a + .12) * 116]], { fill: P.white, lw: S.lw * .7 }); } shape(ell(0, 0, 102, 102), { fill: P.white }); C.face(0, -18, 54, { eyes: { ly: .8, type: 'open' }, brow: 'up', mouth: { type: 'o', w: 1 } }); }
  else { shape(spline([[30, -112], [-60, -90], [-104, 0], [-60, 90], [30, 112], [-10, 50], [-16, 0], [-10, -50]], true, 8), { fill: P.white }); pieEye(-52, -20, 15, 20, { lx: .4, ly: .7, lwk: .7 }); mouth(-40, 34, 30, 'o'); for (const [x, y] of [[60, -90], [120, 20], [70, 110]]) T.dot(x, y, 7, P.white); } pop();
  const down = dt < .16 ? 1 : 0, lift = down ? 0 : Math.min(1, (dt - .16) * 6), sq = down ? -.34 : .06 * Math.sin(dt * 30) * Math.exp(-dt * 6), ring = !down && dt > .2 ? Math.sin(two(t) * 90) * .28 : 0;
  shadow(500, 1392, 230, 28);
  C.clock({ x: 500, y: 1390, k: 2.05, sq, ring, face: down ? { eyes: { type: 'squeeze' }, mouth: { type: 'wavy', w: 1.1 } } : { eyes: { type: 'wide', lx: .4, ly: -.8 }, brow: 'sad', mouth: { type: 'open', w: 1, open: .7 } } });
  if (n >= 3) { push(); translate(420, 1250); rotate(-.5); shape(rr(-44, -14, 88, 28, 12), { fill: P.pale, lw: S.lw * .7 }); pop(); }
  const hy = down ? 1040 : lerp(1000, 760, lift);
  shape(noodle([1160, 1480], [590, hy - 34], -330 + lift * 60, 66, 60), { fill: P.pale }); for (let i = 0; i < 1; i++) glove(590, hy - 34, Math.PI * .86, down ? 'open' : 'open', 2.7, { flip: true });
  if (down) { C.sweatLines(500, 1090, 250, 330, Math.PI * .98, Math.PI * 1.3, 3, 1.2); C.sweatLines(500, 1090, 250, 330, -.72, .06, 3, 1.2); }
}
// 6, 7 ———— the same shot twice
function fridge(full, t) {
  const b = br(t), q = (full ? .016 : .006) * b; push(); translate(690, 1470); scale(1 - q * .5, 1 + q);
  for (const d of [-1, 1]) shape(rect(d * 190 - 22, -34, 44, 40), { fill: P.dark });
  shape(rr(-240, -1010, 480, 990, 56), { fill: P.pale, shade: () => fl(rect(190, -1020, 70, 1010), 'rgba(20,18,16,.18)') });
  shape(rr(-214, -984, 428, 236, 34), { fill: P.white, lw: S.lw * .8 });
  C.face(0, -884, 78, full ? { eyes: { type: 'open', lx: -.5, ly: .3 }, brow: 'up', cheeks: true, mouth: { type: 'grin', w: 1.1 } } : { eyes: { type: 'shut' }, mouth: { type: 'o', w: .6 } });
  shape(rr(-214, -728, 428, 672, 20), { fill: full ? P.white : '#4A4844', shade: () => { if (!full) fl(rect(-214, -728, 60, 700), 'rgba(0,0,0,.3)'); } });
  const sh = [-520, -300, -76]; for (const y of sh) shape(rect(-210, y, 420, 14), { fill: full ? P.light : P.dmid, lw: S.lw * .7 });
  const f = (x, y, s, o) => C.face(x, y, s, { nose: false, ...o });
  if (full) {
    // cake, milk, fish / roast, jelly / cheese, eggs, melon
    push(); translate(-110, -520); scale(1, 1 + q * 2); shape(rr(-78, -98, 156, 98, 12), { fill: P.light }); shape(spline([[-82, -92], [-60, -118], [60, -118], [82, -92], [58, -62], [30, -78], [0, -58], [-34, -78], [-58, -60]], true, 6), { fill: P.white }); shape(ell(0, -130, 15, 15), { fill: P.ink }); f(0, -44, 24, { eyes: { type: 'happy' } }); pop();
    push(); translate(36, -520); shape(spline([[-34, 0], [-36, -96], [-18, -128], [-18, -160], [18, -160], [18, -128], [36, -96], [34, 0]], true, 5), { fill: P.white }); shape(rr(-22, -174, 44, 20, 6), { fill: P.dmid }); f(0, -76, 22, { eyes: { lx: -.6 } }); pop();
    push(); translate(142, -520); shape(spline([[-50, -10], [-44, -80], [0, -104], [44, -80], [50, -10]], true, 6), { fill: G.body }); f(0, -56, 24, { eyes: { lx: -.6 }, mouth: { type: 'grin', w: .9 } }); pop();
    push(); translate(-86, -300); scale(1, 1 - q * 2); shape(ell(0, -10, 124, 18), { fill: P.light }); shape(spline([[-92, -14], [-88, -76], [-30, -122], [50, -110], [94, -56], [88, -14]], true, 7), { fill: G.bodyD }); stroke([[86, -70], [124, -104]], S.lw * 2.6, { line: P.ink }); shape(ell(128, -110, 14, 14), { fill: P.white }); f(-10, -66, 27, { eyes: { lx: -.5 } }); pop();
    push(); translate(134, -300); rotate(b * .04); shape(spline([[-58, 0], [-50, -66], [-28, -108], [28, -108], [50, -66], [58, 0]], true, 6), { fill: P.light }); f(0, -56, 24, { eyes: { type: 'happy' }, mouth: { type: 'grin', w: .9 } }); pop();
    push(); translate(-108, -76); shape([[-86, 0], [80, 0], [80, -66], [-86, -108]], { fill: P.pale }); for (const [x, y, r] of [[-54, -26, 11], [46, -22, 9], [54, -52, 7]]) shape(ell(x, y, r, r), { fill: G.body, lw: S.lw * .5 }); f(-6, -48, 22, { eyes: { lx: -.6 } }); pop();
    for (const [x, r] of [[46, 44], [138, 62]]) { push(); translate(x, -76); shape(ell(0, -r, r, r * 1.05), { fill: x > 100 ? G.bodyD : P.white }); f(0, -r - 6, r * .46, { eyes: { lx: -.6 } }); pop(); }
  } else {
    push(); translate(10, -300); shape(spline([[-72, -44], [-46, -80], [0, -90], [46, -80], [72, -44], [46, -8], [0, 0], [-46, -8]], true, 7), { fill: P.pale }); f(0, -52, 27, { eyes: { lx: -.8, ly: .5 }, brow: 'sad', mouth: { type: 'frown', w: .8, y: .9 } }); pop();
    for (let i = 0; i < 4; i++) stroke([[-214, -728], [-214 + [96, 74, 44, 12][i], -728 + [10, 44, 72, 96][i]]], S.lw * .4, { line: P.mid }); for (const r of [40, 70]) stroke(arc(-214, -728, r, r, .08, 1.45, 6), S.lw * .4, { line: P.mid });
  }
  // open door, seen edge-on
  shape([[240, -728], [366, -790], [366, -30], [240, -56]], { fill: P.light }); shape([[262, -690], [344, -734], [344, -92], [262, -104]], { fill: P.pale, lw: S.lw * .7 });
  for (const y of [-520, -300]) shape([[262, y], [344, y - 12], [344, y + 22], [262, y + 26]], { fill: G.body, lw: S.lw * .7 });
  pop();
  if (!full) { flatZ(386, 700, 40, t, 0); flatZ(310, 620, 56, t, .4); flatZ(210, 524, 74, t, .8); }
}
function flatZ(x, y, s, t, ph) { const d = 8 * Math.sin((two(t) + ph) * TAU / 2); stroke([[x - s / 2, y - s / 2 + d], [x + s / 2, y - s / 2 + d], [x - s / 2, y + s / 2 + d], [x + s / 2, y + s / 2 + d]], S.lw * 1.3, { line: P.white }); }
export function shotFridge1(t) {
  const b = br(t); cam('kit', () => R.kitchen(false), 540, 1014, .9, .003 * b); shadow(690, 1470, 320, 30); fridge(true, t); shadow(212, 1512, 180, 26);
  C.man({ x: 210, y: 1500, k: 1.4, sq: .02 * b, lean: -8, wear: 'pj', armL: { x: -116, y: -470 + b * 6, bend: 60, hand: 'open' }, armR: { x: 122, y: -440 - b * 6, bend: -50, hand: 'open' }, footL: { x: -42, y: -14 }, footR: { x: 42, y: -14 }, head: { turn: .75, rot: -.08, brow: 'up', eyes: { lx: .8, ly: -.1 }, mouth: { type: 'grin', w: 58 } } });
}
export function shotFridge2(t) {
  cam('kit_dim', () => R.kitchen(true), 540, 1014, .9); shadow(690, 1470, 320, 30); fridge(false, t); const b = br(t) * .5;
  // the puddle
  push(); translate(300, 1476); shape(spline([[-290, 18], [-250, -34], [-150, -52], [-60, -78], [60, -84], [170, -50], [300, -36], [350, 14], [240, 50], [60, 62], [-140, 58]], true, 8), { fill: P.pale, shade: () => { for (let i = -4; i < 6; i++) fl(ribbon(quad([i * 34, -90], [i * 58, -30], [i * 78, 70], 8), 9, 9, false), 'rgba(20,18,16,.16)'); } });
  glove(-262, 6, Math.PI - .1, 'open', 1.5, { flip: true }); glove(318, 8, .12, 'open', 1.5); pop();
  push(); translate(300, 1344 + b * 3); rotate(-.16); scale(1.5, 1.34 + b * .02); C.hisHead({ turn: .7, brow: 'sad', eyes: { lx: .7, ly: -.6, lid: .4 }, mouth: { type: 'frown', w: 42 } }); pop();
}
// 8 ———— the baritone
export function shotShower(t) {
  cam('bath', R.bath, 540, 1030); const b = br(t), T2 = two(t), sing = Math.sin(T2 * TAU * 2) > 0;
  // shower head with a face
  shape(noodle([1010, 1300], [1010, 560], 0, 26, 26), { fill: P.light }); shape(noodle([1010, 560], [800, 520], -70, 26, 26), { fill: P.light });
  push(); translate(770, 560); rotate(.5); shape(spline([[-40, -70], [40, -70], [104, 40], [96, 66], [-96, 66], [-104, 40]], true, 6), { fill: P.pale }); C.face(0, -8, 42, { rot: -.5, eyes: { type: 'squeeze' }, nose: false, mouth: { type: 'wavy', w: .9 } }); pop();
  for (let i = 0; i < 11; i++) { const p = (T2 * 2.4 + hash(i)) % 1, x0 = 690 + i * 12, x1 = 400 + i * 40; for (const q of [p, (p + .5) % 1]) stroke([[lerp(x0, x1, q), lerp(630, 1240, q)], [lerp(x0, x1, q + .09), lerp(630, 1240, q + .09)]], S.lw * .8, { line: P.white }); }
  C.man({ x: 500, y: 1660, k: 1.62, wear: 'bare', legs: false, lean: -6, sq: .02 * b, armL: { x: -150, y: -456 + b * 8, bend: 66, hand: 'open' }, armR: { x: 74, y: -336, bend: -92, hand: 'grab', ang: -1.9, over: true, k: 1.05 }, head: { turn: -.15, rot: -.1 * b, hair: 'dance', hairT: T2 * TAU * 2, brow: 'up', eyes: { type: 'shut' }, mouth: { type: sing ? 'yawn' : 'open', w: 54, dy: 0, open: .5 } } });
  push(); translate(612, 1096); rotate(-.4); shape(rr(-17, -10, 34, 170, 14), { fill: P.dmid }); shape(rr(-36, -96, 72, 96, 24), { fill: P.light }); for (let i = -2; i <= 2; i++) stroke([[i * 13, -88], [i * 13, -14]], S.lw * .5); pop();
  // tub
  shape(spline([[120, 1330], [150, 1560], [240, 1640], [540, 1656], [840, 1640], [930, 1560], [960, 1330]], true, 7), { fill: P.pale, shade: () => fl([[820, 1300], [980, 1300], [980, 1700], [720, 1700]], 'rgba(20,18,16,.16)') });
  shape(rr(76, 1286, 928, 66, 33), { fill: P.white }); for (const d of [-1, 1]) shape(ell(540 + d * 300, 1660, 46, 32), { fill: P.dmid });
  for (const [x, y, r] of [[250, 1282, 40], [310, 1262, 48], [380, 1282, 38], [700, 1280, 44], [770, 1262, 34], [650, 1290, 30], [190, 1294, 28]]) shape(ell(x, y + b * 3, r, r * .9), { fill: P.white, lw: S.lw * .8 });
  for (const [x, y, s, ph] of [[190, 700, 1, 0], [300, 560, .8, .5]]) { const dy = 14 * Math.sin((T2 + ph) * TAU); push(); translate(x, y + dy); scale(s); stroke([[0, 0], [0, -90], [56, -106], [56, -16]], S.lw * 1.5); shape(ell(-16, 4, 20, 15), { fill: P.ink }); shape(ell(40, -12, 20, 15), { fill: P.ink }); pop(); }
}
// 9 ———— a small funeral
export function shotDrain(t) {
  cam('tub', R.tub, 540, 1066, 1 + .05 * seg(t, 27.5, 30.5)); const b = br(t), T2 = two(t), cx = 540, cy = 1000;
  for (let i = 0; i < 3; i++) stroke(arc(cx, cy, 330 - i * 34, 300 - i * 32, T2 * 1.6 + i * 1.9, T2 * 1.6 + i * 1.9 + 1.5, 20), S.lw * .9, { line: P.white });
  shape(ell(cx, cy, 226, 206), { fill: P.light }); shape(ell(cx, cy, 184, 166), { fill: P.dmid }); for (let r = 0; r < 2; r++) for (let i = 0; i < (r ? 9 : 4); i++) { const a = i / (r ? 9 : 4) * TAU + r * .3; shape(ell(cx + Math.cos(a) * (r ? 122 : 48), cy + Math.sin(a) * (r ? 108 : 42), 22, 19), { fill: P.ink, lw: S.lw * .6 }); }
  // the hair
  const h = spline([[cx + 14, cy + 34], [cx + 60, cy - 30], [cx + 6, cy - 92], [cx - 60, cy - 160], [cx - 6, cy - 240 + b * 6], [cx + 66, cy - 290 + b * 8]], false, 9);
  stroke(h, S.lw * 3.1); shape(ell(cx + 72, cy - 300 + b * 8, 46, 48), { fill: P.ink }); pieEye(cx + 56, cy - 308 + b * 8, 15, 20, { lx: -.2, ly: .3, lwk: .4 }); pieEye(cx + 90, cy - 308 + b * 8, 15, 20, { lx: -.2, ly: .3, lwk: .4 }); stroke(quad([cx + 58, cy - 272 + b * 8], [cx + 72, cy - 282 + b * 8], [cx + 88, cy - 270 + b * 8]), S.lw * .8, { line: P.white });
  { const w = Math.sin(T2 * TAU * 1) * .3; stroke(quad([cx - 22, cy - 224], [cx - 110, cy - 220], [cx - 150, cy - 296]), S.lw * 2.2); glove(cx - 152, cy - 298, -1.7 + w, 'wave', 1.5); }
  // soap, hat held to the chest; duck in tears
  push(); translate(230, 1430); rotate(-.06 + .02 * b); shape(rr(-150, -190, 300, 220, 70), { fill: P.white, shade: () => fl(rect(84, -200, 80, 240), 'rgba(20,18,16,.12)') }); C.face(16, -104, 58, { eyes: { type: 'shut' }, brow: 'sad', mouth: { type: 'frown', w: .8 } }); shape(noodle([-140, -60], [-24, 26], -70, 20, 20), { fill: P.ink }); shape(rr(-30, -18, 108, 92, 8), { fill: P.dark }); shape(rr(-62, 66, 172, 22, 10), { fill: P.dark }); fl(rect(-28, 40, 104, 16), P.mid); glove(-34, 28, .1, 'grab', 1.2); pop();
  push(); translate(850, 1450); rotate(.02 * -b); shape(spline([[-130, -40], [-150, 30], [-60, 80], [70, 80], [160, 20], [178, -70], [110, -30], [30, -60]], true, 7), { fill: P.light }); shape(ell(-40, -116, 92, 88), { fill: P.light }); shape(spline([[-116, -106], [-178, -96], [-176, -74], [-112, -76]], true, 5), { fill: P.dmid }); pieEye(-72, -140, 20, 26, { lx: -.6, ly: -.5, lwk: .8 }); pieEye(-24, -140, 20, 26, { lx: -.6, ly: -.5, lwk: .8 }); brow(-74, -186, 38, 'sad', -1); brow(-22, -186, 38, 'sad', 1); const d = (T2 * 1.2) % 1; shape(spline([[-66, -112 + d * 90], [-54, -88 + d * 90], [-66, -74 + d * 90], [-78, -88 + d * 90]], true, 5), { fill: P.white, lw: S.lw * .7 }); pop();
}
// 10, 11 ———— the bed
function bedShot(t, lit) {
  const b = br(t), q = lit ? .01 * b : 0;
  shape(rr(60, 860, 960, 560, 70), { fill: P.dmid }); shape(rr(100, 900, 880, 500, 50), { fill: G.bodyD, lw: S.lw * .8 });
  for (const x of [320, 770]) shape(spline([[x - 196, 1010], [x, 976], [x + 196, 1010], [x + 210, 1110], [x + 190, 1210], [x, 1232], [x - 190, 1210], [x - 210, 1110]], true, 7), { fill: P.white, shade: () => fl(spline([[x + 60, 1240], [x + 230, 1240], [x + 230, 1000], [x + 160, 1100]], true, 5), 'rgba(20,18,16,.1)') });
  return { b, q };
}
const quilt = q => { shape(spline([[20, 1300], [180, 1262], [330, 1236 - q * 900], [500, 1268], [760, 1290], [1060, 1296], [1110, 1500], [1110, 2000], [-30, 2000], [-30, 1500]], true, 7), { fill: G.body, shade: () => { for (let i = -7; i < 8; i++) fl([[540 + i * 84 - 13, 1200], [540 + i * 84 + 13, 1200], [540 + i * 124 + 18, 2000], [540 + i * 124 - 18, 2000]], 'rgba(20,18,16,.13)'); for (let i = 0; i < 7; i++) fl(rect(-40, 1330 + i * 104, 1180, 28), 'rgba(255,253,245,.15)'); } }); shape(spline([[10, 1296], [330, 1230 - q * 900], [520, 1262], [1070, 1290], [1070, 1350], [520, 1326], [330, 1296 - q * 900], [10, 1360]], true, 7), { fill: P.pale }); };
export function shotRead(t) {
  cam('bed_d', () => R.bedroom(false), 540, 1000); const { q, b } = bedShot(t, true);
  C.lamp({ x: 96, y: 1190, h: 262, k: 1.3, lit: true, lean: 86, tilt: .42, table: false, sq: q, face: { eyes: { lx: .5, ly: .9 }, brow: 'up', mouth: { type: 'smile', w: .8 } } });
  C.man({ x: 380, y: 1590, k: 1.42, wear: 'pj', legs: false, sq: q, armL: { x: -104, y: -276, bend: 30, hand: 'grab', ang: -.4, over: true }, armR: { x: 116, y: -276, bend: -30, hand: 'grab', ang: Math.PI + .4, over: true, flip: true }, head: { turn: 0, dx: 6, dy: 14, brow: 'up', eyes: { lx: Math.sin(two(t) * 3) * .5, ly: .9, lid: .34 }, mouth: { type: 'smile', w: 40 } },
    mid: () => { shape([[-126, -372], [2, -350], [2, -214], [-126, -236]], { fill: P.dark }); shape([[138, -372], [10, -350], [10, -214], [138, -236]], { fill: P.dark }); stroke([[6, -350], [6, -214]], S.lw); shape(ell(74, -296, 24, 27), { fill: P.pale, lw: S.lw * .6 }); } });
  quilt(q);
}
export const DARK = { off: 37.0, say: 37.5, eyes: 40.0 };
export function shotDark(t) {
  const off = t >= DARK.off, open = seg(t, DARK.eyes - .1, DARK.eyes + .1);
  cam(off ? 'bed_n' : 'bed_d', () => R.bedroom(off), 540, 1000); const { q } = bedShot(t, !off);
  C.lamp({ x: 96, y: 1190, h: 230, k: 1.3, lit: !off, lean: 20, table: false, face: off ? { eyes: { type: open ? 'wide' : 'shut', lx: .9 }, brow: open ? 'sad' : 'flat', mouth: { type: open ? 'wavy' : 'o', w: .6 } } : { eyes: { lid: .5, lidCol: P.white }, mouth: { type: 'smile', w: .7 } } });
  const sc = open > 0;
  C.man({ x: 340, y: 1640, k: 1.42, wear: 'pj', legs: false, armL: { x: -84, y: -262, bend: 30, hand: 'grab', ang: -1.2, over: true }, armR: { x: 70, y: -262, bend: -30, hand: 'grab', ang: -1.9, over: true, flip: true }, head: { turn: sc ? .4 : 0, dy: 14, brow: sc ? 'sad' : 'up', hair: sc ? 'end' : 'curl', eyes: sc ? { type: 'wide', lx: .95 } : { lx: 0, ly: -.3, lid: t > 39 ? .15 : .4 }, mouth: { type: t > DARK.say && t < DARK.say + .7 ? 'open' : sc ? 'wavy' : 'flat', w: 40, open: .35 } } });
  quilt(0);
  if (off) {
    // darkness, with a moonlit patch over him
    const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); const m = g.createRadialGradient(350, 1020, 120, 350, 1020, 560); m.addColorStop(0, 'rgba(8,8,10,.12)'); m.addColorStop(.55, 'rgba(8,8,10,.55)'); m.addColorStop(1, 'rgba(8,8,10,.84)'); g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
    if (open) { g.filter = 'blur(34px)'; g.fillStyle = 'rgba(6,6,8,.96)'; g.beginPath(); g.ellipse(790, 970, 190, 170, 0, 0, 7); g.fill(); g.filter = 'none'; for (const d of [-1, 1]) pieEye(790 + d * 58, 1010, 42, 60 * open, { lx: -.8, ly: .1, side: d }); }
  }
}
// 12 ———— extreme close-up
export function shotTerror(t) {
  flat(); const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#121210'; g.fillRect(0, 0, 1080, 1920);
  const a = t - 41.5, z = lerp(3.2, 4.7, clamp(back(clamp(a / .22), 2.2), 0, 1.3)), sh = 4 * Math.sin(two(t) * 80);
  g.filter = 'blur(60px)'; g.fillStyle = 'rgba(150,147,138,.55)'; g.beginPath(); g.ellipse(430, 1000, 420, 620, 0, 0, 7); g.fill(); g.filter = 'none';
  const near = ss(seg(t, 42.6, 44.2)); for (const d of [-1, 1]) pieEye(lerp(920, 890, near) + d * 58, lerp(620, 660, near), 44, 62, { lx: -.7, ly: .4, side: d, lwk: .8 });
  if (t > 42.7) stroke(quad([lerp(870, 838, near), 760], [890, 800], [940, 752]), S.lw * 1.3, { line: P.white });
  push(); translate(450 + sh, 960); scale(z); C.hisHead({ turn: .2, brow: 'sad', browY: -6, hair: 'end', eyes: { type: 'wide', lx: t > 42.7 ? .9 : 0 }, mouth: { type: 'wavy', w: 66, dy: 4 }, sweat: [[-88, -46, 7], [-84, 60, 6], [84, 52, 7]] }); pop();
}
// 13 ———— she is back
export function shotReturn(t) {
  const u = ss(seg(t, 47.0, 47.5)); cam('living_shut', () => R.living('shut'), 540, 1030, 1 + .06 * ss(seg(t, 48, 51.5))); const b = br(t), nod = t < 47 ? .05 * Math.max(0, Math.sin(two(t - 44.5) * TAU * 2)) : 0;
  windowGuy(540, 960, .92, { sq: -nod, face: { eyes: t < 47 ? { lx: -.7, ly: .4 } : { lx: -.8, ly: .8 }, brow: t < 47 ? 'up' : 'sad', mouth: { type: t < 47 ? 'smile' : 'o', w: .8 } } });
  C.lamp({ x: 1000, y: 1330, h: 430, k: 1, sq: -nod, lean: -34, face: { eyes: { lx: -.9, ly: .4 }, brow: t < 47 ? 'flat' : 'up', mouth: { type: t < 47 ? 'smile' : 'o', w: .7 } } });
  C.armchair({ x: 110, y: 1370, k: 1.02, sq: -nod, face: { eyes: { lx: .8, ly: -.2 }, brow: t < 47 ? 'flat' : 'up', mouth: { type: t < 47 ? 'smile' : 'o', w: .8 } } }); C.chairArms({ x: 110, y: 1370, k: 1.02 });
  shadow(330, 1492, 210, 28); shadow(800, 1482, 190, 26);
  push(); translate(330, 1480); scale(1.34); capeBack(); pop();
  C.man({ x: 330, y: 1480, k: 1.34, wear: 'pj', sq: .01 * b, lean: lerp(0, 10, u), armL: { x: -56, y: -214, bend: 40, hand: 'grab', ang: 0, over: true }, armR: { x: lerp(56, 128, u), y: lerp(-214, -430, u), bend: -40, hand: u > .5 ? 'wave' : 'grab', ang: u > .5 ? -1.35 : Math.PI, over: true, flip: u <= .5 }, head: { turn: .7, rot: -.05 * u, brow: u > .5 ? 'up' : 'sad', eyes: { lx: .8, ly: -.1 }, mouth: { type: u > .5 ? (Math.sin(two(t) * TAU * 2.5) > 0 && t < 51.7 ? 'open' : 'smile') : 'frown', w: 44, open: .4 } } });
  C.wife({ x: 790, y: 1476, k: 1.34, sq: .008 * b, folded: true, head: { turn: -.5, brow: 'flat', eyes: { lx: -.9, lid: t < 47 ? .35 : .45 } } });
  C.suitcase({ x: 610, y: 1500, k: .86, hh: 60, sq: -nod, face: { eyes: { lx: t < 47 ? .6 : -.7, ly: -.6 }, brow: t < 47 ? 'up' : 'sad', mouth: { type: t < 47 ? 'smile' : 'o', w: .9 } } });
}
// 14 ———— the stare
export function shotStare(t) {
  flat(); const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#7D7A72'; g.fillRect(0, 0, 1080, 1920); for (let x = -20; x < 1100; x += 150) { g.fillStyle = 'rgba(255,253,245,.07)'; g.fillRect(x, 0, 56, 1920); }
  const z = 4.5 + .35 * seg(t, 52, 53.5), tw = t > 53.0 ? 1 : 0; push(); translate(540, 940); scale(z); C.herHead({ turn: 0, brow: tw ? 'angry' : 'flat', browY: tw ? 2 : 0, eyes: { lx: 0, ly: .05, lid: .46 } }); pop();
  push(); translate(230, 1960); scale(2.0); C.suitcase({ handle: false, face: { eyes: { lx: .5, ly: -.9, type: 'wide' }, brow: 'sad', mouth: { type: 'wavy', w: .9 } } }); pop();
}
// 15 ———— shut out
export function shotPorch(t) {
  cam('porch', R.porch, 540, 1060); const b = br(t);
  // the door is asleep; the lit window is having a lovely evening
  push(); translate(310, 1350); shape(rect(-176, -880, 352, 880), { fill: G.body }); for (const y of [-840, -390]) shape(rr(-140, y, 280, y < -500 ? 330 : 330, 8), { fill: G.bodyD, lw: S.lw * .8 }); C.face(0, -700, 66, { eyes: { type: 'shut' }, mouth: { type: 'smile', w: .9 } }); shape(ell(140, -440, 20, 20), { fill: P.pale }); pop();
  const g = T.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const w0 = T.tx(642, 592), w1 = T.tx(998, 1028); g.beginPath(); g.rect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]); g.clip();
  const wv = Math.sin(two(t) * TAU * 1.5) * .3; C.suitcase({ x: 740, y: 1086, k: 1.12, handle: false, arm: { side: 1, x: 142, y: -250, bend: -24, ang: -1.3 + wv }, face: { eyes: { type: 'happy' }, mouth: { type: 'grin', w: 1 } } }); g.restore();
  T.g.setTransform(1, 0, 0, 1, 0, 0); shape(rect(812, 592, 12, 436), { fill: P.light, lw: S.lw * .7 });
  // him
  shadow(330, 1536, 230, 26); push(); translate(330, 1524); scale(1.22); translate(0, 70); capeBack(1.08); pop();
  C.man({ x: 330, y: 1610, k: 1.22, wear: 'pj', hip: [0, -168], len: 160, sq: .008 * b, footL: { x: -78, y: 6, bend: -46, dir: -1 }, footR: { x: 78, y: 6, bend: 46, dir: 1 }, armL: { x: -34, y: -204, bend: 60, hand: 'grab', ang: .3, over: true }, armR: { x: 34, y: -196, bend: -60, hand: 'grab', ang: Math.PI - .3, over: true, flip: true }, head: { turn: .15, brow: 'flat', eyes: { lx: t > 55.6 ? .9 : 0, ly: t > 55.6 ? -.7 : .1, lid: .3 }, mouth: { type: 'flat', w: 40 } } });
  // iris
  const c = T.tx(330, 1230), r = t < 57 ? lerp(1500, 640, ss(seg(t, 53.5, 54.6))) : lerp(640, 0, ss(seg(t, 57, 57.8))); iris(lerp(540, c[0], ss(seg(t, 56.8, 57.5))), lerp(1060, c[1], ss(seg(t, 56.8, 57.5))), r);
}
function iris(x, y, r) { const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0B0A09'; g.beginPath(); g.rect(0, 0, 1080, 1920); g.arc(x, y, Math.max(0, r), 0, TAU, true); g.fill(); }
export const FN = { window: shotWindow, profile: shotProfile, title: shotTitle, blanket: shotBlanket, snooze: shotSnooze, fridge1: shotFridge1, fridge2: shotFridge2, shower: shotShower, drain: shotDrain, read: shotRead, dark: shotDark, terror: shotTerror, return: shotReturn, stare: shotStare, porch: shotPorch };
