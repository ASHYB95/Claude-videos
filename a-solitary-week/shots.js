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
const st = id => SHOTS.find(s => s[1] === id)?.[0] ?? 0; // shots kept for a later part (shower, drain) are not on this timeline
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
  const u = ss(seg(t, 0, 2.3)); cam('living_open', () => R.living('open'), lerp(540, 500, u), lerp(980, 1000, u), lerp(1, 1.07, u));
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
  const u = seg(t, st('profile'), st('profile') + 3), z = lerp(1, 1.1, ss(u)); cam('glow', R.glow, 540, 960, z);
  const chew = Math.sin(two(t) * TAU * 2) > 0 ? 1 : 0, look = t > st('profile') + .75;
  C.man({ x: 700, y: 2230, k: 3.1, lean: -8, head: { turn: -.9, rot: .1 - chew * .012, brow: 'up', eyes: { lx: -.8, ly: -.7, lid: .4 }, mouth: { type: 'smile', w: 40 } }, armL: { x: -34, y: -284, bend: 66, hand: 'grab', ang: -.7, over: true }, armR: { x: 48, y: -284, bend: -66, hand: 'grab', ang: Math.PI + .7, over: true, flip: true } });
  push(); translate(590, 962); rotate(chew * .03);
  C.pencil({ x: 0, y: 0, ang: Math.PI + .2, k: 2.35, flip: true, face: { s: 21, brow: 'sad', eyes: { type: 'wide', lx: look ? 0 : -.8, ly: look ? .1 : 0 }, mouth: { type: chew ? 'wavy' : 'o', w: 1, y: .84 } } });
  pop();
  if (chew) C.sweatLines(560, 1000, 70, 110, 1.3, 2.4, 3, .9);
}
// 3 ———— alone at last
export function shotTitle(t) {
  cam('living_shut', () => R.living('shut')); const b = br(t), slam = t < st('title') + .25, j = Math.abs(Math.sin(two(t - st('title') - .25) * TAU));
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
  const u = ss(seg(t, st('blanket'), st('blanket') + 2.6)); cam('above', R.above, 540, lerp(840, 872, u), lerp(1.28, .93, u)); const b = br(t), q = .008 * b;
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
// 5 ———— snooze: the hits speed up
export const HITS = [14.75, 15.5, 16.0, 16.5, 17.0, 17.25, 17.5, 17.75, 18.0, 18.25, 18.5, 18.75, 19.0, 19.25]; // speeds up on "injudicious"; never faster than 4 a second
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
const PICK = [0, 3, 5]; // cake, roast, cheese
const pickAt = t => Math.max(0, Math.floor((two(t) - st('fridge1')) / BEAT));
function fridge(full, t) {
  const hop = i => full && PICK[pickAt(t) % 3] === i ? 34 * Math.sin(Math.PI * clamp(((two(t) - st('fridge1')) % BEAT) / .4)) : 0;
  const edge = full ? 0 : -clamp((two(t) - st('fridge2') - 1.6) / .9) * 72 + (two(t) - st('fridge2') > 1.6 && two(t) - st('fridge2') < 2.5 ? 7 * Math.sin(two(t) * 60) : 0);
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
    push(); translate(-110, -520 - hop(0)); scale(1, 1 + q * 2); shape(rr(-78, -98, 156, 98, 12), { fill: P.light }); shape(spline([[-82, -92], [-60, -118], [60, -118], [82, -92], [58, -62], [30, -78], [0, -58], [-34, -78], [-58, -60]], true, 6), { fill: P.white }); shape(ell(0, -130, 15, 15), { fill: P.ink }); f(0, -44, 24, { eyes: { type: 'happy' } }); pop();
    push(); translate(36, -520); shape(spline([[-34, 0], [-36, -96], [-18, -128], [-18, -160], [18, -160], [18, -128], [36, -96], [34, 0]], true, 5), { fill: P.white }); shape(rr(-22, -174, 44, 20, 6), { fill: P.dmid }); f(0, -76, 22, { eyes: { lx: -.6 } }); pop();
    push(); translate(142, -520); shape(spline([[-50, -10], [-44, -80], [0, -104], [44, -80], [50, -10]], true, 6), { fill: G.body }); f(0, -56, 24, { eyes: { lx: -.6 }, mouth: { type: 'grin', w: .9 } }); pop();
    push(); translate(-86, -300 - hop(3)); scale(1, 1 - q * 2); shape(ell(0, -10, 124, 18), { fill: P.light }); shape(spline([[-92, -14], [-88, -76], [-30, -122], [50, -110], [94, -56], [88, -14]], true, 7), { fill: G.bodyD }); stroke([[86, -70], [124, -104]], S.lw * 2.6, { line: P.ink }); shape(ell(128, -110, 14, 14), { fill: P.white }); f(-10, -66, 27, { eyes: { lx: -.5 } }); pop();
    push(); translate(134, -300); rotate(b * .04); shape(spline([[-58, 0], [-50, -66], [-28, -108], [28, -108], [50, -66], [58, 0]], true, 6), { fill: P.light }); f(0, -56, 24, { eyes: { type: 'happy' }, mouth: { type: 'grin', w: .9 } }); pop();
    push(); translate(-108, -76 - hop(5)); shape([[-86, 0], [80, 0], [80, -66], [-86, -108]], { fill: P.pale }); for (const [x, y, r] of [[-54, -26, 11], [46, -22, 9], [54, -52, 7]]) shape(ell(x, y, r, r), { fill: G.body, lw: S.lw * .5 }); f(-6, -48, 22, { eyes: { lx: -.6 } }); pop();
    for (const [x, r] of [[46, 44], [138, 62]]) { push(); translate(x, -76); shape(ell(0, -r, r, r * 1.05), { fill: x > 100 ? G.bodyD : P.white }); f(0, -r - 6, r * .46, { eyes: { lx: -.6 } }); pop(); }
  } else {
    push(); translate(70 - edge * .75, -300); shape(spline([[-72, -44], [-46, -80], [0, -90], [46, -80], [72, -44], [46, -8], [0, 0], [-46, -8]], true, 7), { fill: P.pale }); f(0, -52, 27, { eyes: { lx: -.8, ly: .5 }, brow: 'sad', mouth: { type: 'frown', w: .8, y: .9 } }); pop();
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
  const pk = pickAt(t) % 3, ph = ((two(t) - st('fridge1')) % BEAT) / BEAT, up = Math.abs(Math.sin(ph * Math.PI)), ty = [-446, -330, -214][pk];
  C.man({ x: 210, y: 1500 - 30 * up, k: 1.4, sq: (up - .5) * .05, lean: -8, wear: 'pj', armL: { x: -112, y: -470 + (pickAt(t) % 2 ? 70 : 0) + b * 6, bend: 60, hand: 'open' }, armR: { x: 118 + 8 * up, y: ty, bend: -46, hand: 'point', ang: [-.25, .05, .3][pk] }, footL: { x: -42, y: -14 - 8 * up }, footR: { x: 42, y: -14 - 8 * up }, head: { turn: .75, rot: -.08 + .05 * pk, brow: 'up', eyes: { lx: .8, ly: [-.4, .1, .6][pk] }, mouth: { type: 'grin', w: 58 } } });
}
export function shotFridge2(t) {
  cam('kit_dim', () => R.kitchen(true), 540, 1014, .9); shadow(690, 1470, 320, 30); fridge(false, t); const b = br(t) * .5;
  // the puddle
  push(); translate(300, 1476); shape(spline([[-290, 18], [-250, -34], [-150, -52], [-60, -78], [60, -84], [170, -50], [300, -36], [350, 14], [240, 50], [60, 62], [-140, 58]], true, 8), { fill: P.pale, shade: () => { for (let i = -4; i < 6; i++) fl(ribbon(quad([i * 34, -90], [i * 58, -30], [i * 78, 70], 8), 9, 9, false), 'rgba(20,18,16,.16)'); } });
  glove(-262, 6, Math.PI - .1, 'open', 1.5, { flip: true }); glove(318, 8, .12, 'open', 1.5); pop();
  const sk = ss(seg(t, st('fridge2') + .9, st('fridge2') + 3.4)), bl = (t - st('fridge2')) % 1.7 > 1.55;
  push(); translate(300 - 10 * sk, 1344 + 34 * sk + b * 3); rotate(-.16 - .1 * sk); scale(1.5 + .06 * sk, 1.34 - .12 * sk + b * .02); C.hisHead({ turn: .7, brow: 'sad', eyes: bl ? { type: 'shut' } : { lx: .7, ly: -.6, lid: .4 + .12 * sk }, mouth: { type: 'frown', w: 42 } }); pop();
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
function bedShot(t, lit, o = {}) {
  const b = br(t), q = lit ? .01 * b : 0;
  shape(rr(60, 860, 960, 560, 70), { fill: P.dmid }); shape(rr(100, 900, 880, 500, 50), { fill: G.bodyD, lw: S.lw * .8 });
  for (const x of [320, 770]) { push(); translate(x, 1232); if (x < 400) scale(1 + (o.plump || 0) * .16, 1 - (o.plump || 0) * .2); translate(-x, -1232); shape(spline([[x - 196, 1010], [x, 976], [x + 196, 1010], [x + 210, 1110], [x + 190, 1210], [x, 1232], [x - 190, 1210], [x - 210, 1110]], true, 7), { fill: P.white, shade: () => fl(spline([[x + 60, 1240], [x + 230, 1240], [x + 230, 1000], [x + 160, 1100]], true, 5), 'rgba(20,18,16,.1)') }); pop(); }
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
export const DARK = { plump: 32.3, kick: 33.45, mumble: 34.75, off: 36.75, sad: 37, lost: 38.6, eyes: 46.45 };
function shiverGoose(x, y, s, ang, t) { // the gooseflesh, literally
  push(); translate(x, y); rotate(ang); scale(s); const w = Math.sin(two(t) * TAU * 3 + x) > 0 ? 1 : -1;
  for (const d of [-1, 1]) stroke([[d * 7, -14], [d * 7 + w * d * 6, 0], [d * 7 + w * d * 6 + 9, 0]], S.lw * .8);
  shape(spline([[-40, -30], [-26, -44], [4, -46], [24, -34], [18, -16], [-14, -12], [-34, -18]], true, 6), { fill: '#8E8B83', lw: S.lw * .8 });
  shape(noodle([16, -34], [28, -76], 6, 13, 12), { fill: P.ink, lw: S.lw * .8 }); shape(ell(30, -80, 15, 14), { fill: P.ink, lw: S.lw * .8 }); fl(ell(27, -74, 9, 7), P.white); shape([[42, -84], [62, -76], [42, -72]], { fill: P.dmid, lw: S.lw * .7 }); fl(ell(35, -84, 3.6, 4.4), P.white);
  stroke(quad([-20, -34], [-6, -24], [8, -32]), S.lw * .6); pop();
}
// ———— how it used to be: she has the blanket, he has the draught
export function shotRobbed(t) {
  const t0 = st('robbed'), a = t - t0, b = br(t), T2 = two(t), sh = 5 * Math.sin(T2 * 90); cam('bed_n', () => R.bedroom(true), 540, 1000, 1 + .04 * seg(t, t0, t0 + 5)); bedShot(t, false);
  shape(spline([[20, 1290], [540, 1262], [1060, 1290], [1110, 2000], [-30, 2000]], true, 7), { fill: P.pale, shade: () => { for (const [x, y] of [[120, 1500], [430, 1640], [330, 1760]]) fl(ribbon(quad([x, y], [x + 120, y - 30], [x + 240, y + 10], 10), 6, 6, false), 'rgba(20,18,16,.12)'); } });
  // the AC, enjoying itself
  push(); translate(312, 640 + 5 * b); rotate(.03 * Math.sin(T2 * 40)); shape(rr(-232, -84, 464, 168, 34), { fill: P.pale, shade: () => fl(rect(150, -90, 90, 180), 'rgba(20,18,16,.14)') }); shape(rr(-196, 34, 392, 30, 12), { fill: P.dark, lw: S.lw * .8 }); for (let i = -4; i <= 4; i++) stroke([[i * 42, 38], [i * 42 + 6, 60]], S.lw * .6, { line: P.light });
  C.face(0, -34, 50, { eyes: { lx: .2, ly: .9, lid: .2, lidCol: P.pale }, brow: 'angry', mouth: { type: 'smile', w: .9 }, nose: false }); pop();
  for (let i = 0; i < 7; i++) { const p = (T2 * 1.1 + i * .37) % 1, x = 96 + i * 74, y = lerp(735, 1010, p), W = quad([x, y], [x + 30, y + 40], [x - 6, y + 84], 8).concat(quad([x - 6, y + 84], [x - 28, y + 116], [x + 6, y + 134], 6)); T.g.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 1.6); stroke(W, S.lw * 2.2, { line: P.ink }); stroke(W, S.lw * 1, { line: P.white }); T.g.globalAlpha = 1; }
  // him, bare of blanket
  C.man({ x: 330 + sh, y: 1452, k: 1.26, wear: 'pj', hip: [0, -168], len: 160, footL: { x: -62, y: -2, bend: -44, dir: -1 }, footR: { x: 62, y: -2, bend: 44, dir: 1 }, armL: { x: 44, y: -246, bend: 58, hand: 'fist', ang: -.2, over: true }, armR: { x: -44, y: -270, bend: -58, hand: 'fist', ang: Math.PI + .2, over: true, flip: true }, head: { turn: .35, rot: .02 * Math.sin(T2 * 90), hair: 'end', brow: 'sad', eyes: { type: 'open', lx: .8, ly: .3 }, mouth: { type: 'wavy', w: 44 } } });
  for (const d of [-1, 1]) { const fx = 330 + sh + d * 84, fy = 1446; shape(ell(fx, fy, 44, 27), { fill: P.white }); for (let i = 0; i < 4; i++) shape(ell(fx + d * (22 + i * 8), fy - 16 + i * 10, 10, 9), { fill: P.white, lw: S.lw * .7 }); }
  C.sweatLines(330, 1110, 150, 186, Math.PI * .92, Math.PI * 1.12, 3, .9);
  // geese march up his arm on "gooseflesh-ing its way up your limbs"
  const path = spline([[64, 1500], [130, 1430], [178, 1350], [192, 1260], [196, 1180], [226, 1110], [262, 1076]], false, 14), g0 = 2.7;
  for (let i = 0; i < 3; i++) { const p = clamp((a - g0 - i * .35) / 1.5); if (p <= 0) continue; const q = Math.min(p, .92 - i * .36) * (path.length - 2), n = Math.floor(q), f = q - n, A = path[n], B = path[n + 1]; shiverGoose(lerp(A[0], B[0], f) + sh, lerp(A[1], B[1], f), 1.5, Math.atan2(B[1] - A[1], B[0] - A[0]) * .55, t); }
  // her, a very warm parcel
  const q = .014 * b; push(); translate(792, 1330); scale(1 - q, 1 + q);
  shape(spline([[-250, 120], [-262, -10], [-196, -130], [-70, -190], [90, -196], [230, -140], [300, -10], [300, 130], [160, 176], [-120, 176]], true, 8), { fill: G.body, shade: () => { for (let i = -4; i < 5; i++) fl(ribbon(quad([i * 60, -230], [i * 84, 0], [i * 80, 220], 9), 11, 11, false), 'rgba(20,18,16,.13)'); for (let i = 0; i < 5; i++) fl(ribbon(quad([-300, -90 + i * 66], [20, -150 + i * 66], [340, -80 + i * 66], 10), 12, 12, false), 'rgba(255,253,245,.16)'); } });
  push(); translate(-30, -196); rotate(.1); scale(1.36); C.herHead({ turn: -.3, eyes: { type: 'shut' }, mouth: { type: 'smile', w: 30 } }); pop();
  shape(spline([[-190, -96], [-60, -150], [70, -150], [196, -92], [150, -50], [0, -84], [-150, -50]], true, 7), { fill: P.pale }); pop();
}
// "goodnight", his word, drifting off and later coming back
let word = null; export const setWord = f => { word = f; };
export function shotDark(t) {
  const D = DARK, off = t >= D.off, open = seg(t, D.eyes - .1, D.eyes + .1), T2 = two(t), sc = open > 0, S0 = p => Math.max(0, Math.sin(p * Math.PI));
  cam(off ? 'bed_n' : 'bed_d', () => R.bedroom(off), 540, 1000);
  const pl = t > D.plump && t < D.plump + 1 ? Math.max(0, Math.sin((T2 - D.plump) * TAU * 2)) : 0; bedShot(t, false, { plump: pl });
  const reach = seg(t, D.off - .45, D.off - .15) * (1 - seg(t, D.off + .1, D.off + .4)), plR = seg(t, D.plump - .1, D.plump + .05) * (1 - seg(t, D.plump + 1, D.plump + 1.15));
  C.lamp({ x: 96, y: 1190, h: 230, k: 1.3, lit: !off, lean: 20, table: false, face: off ? { eyes: { type: sc ? 'wide' : 'shut', lx: .9 }, brow: sc ? 'sad' : 'flat', mouth: { type: sc ? 'wavy' : 'o', w: .6 } } : { eyes: { lx: .7, ly: .5, lid: .4, lidCol: P.white }, mouth: { type: 'smile', w: .7 } } });
  if (pl > .3) for (let i = 0; i < 5; i++) { push(); translate(500 + i * 18, 960 - i * 20 - 60 * ((T2 * 2) % 1)); rotate(i + T2 * 4); shape(ell(0, 0, 17, 7), { fill: P.white, lw: S.lw * .6 }); pop(); }
  const mum = t > D.mumble && t < D.mumble + .8, sad = t > D.sad, lost = t > D.lost && t < D.lost + 2.6;
  C.man({ x: 340, y: 1640, k: 1.42, wear: 'pj', legs: false,
    armL: { x: lerp(-84, -112, reach), y: lerp(-262, -486, reach), bend: 30, hand: 'grab', ang: lerp(-1.2, -1.9, reach), over: true },
    armR: { x: lerp(70, 132, plR), y: lerp(-262, -440 + pl * 40, plR), bend: lerp(-30, -44, plR), hand: plR > .5 ? 'fist' : 'grab', ang: lerp(-1.9, -.3, plR), over: true, flip: plR <= .5 },
    head: { turn: sc ? .4 : lost ? .5 : plR > .5 ? .35 : 0, dy: 14, brow: sad ? 'sad' : 'up', hair: sc ? 'end' : 'curl', eyes: sc ? { type: 'wide', lx: .95 } : { lx: lost ? .8 : plR > .5 ? .7 : 0, ly: lost ? -.2 : sad ? .3 : -.2, lid: sad ? .28 : .4 }, mouth: { type: mum ? (Math.sin(T2 * TAU * 3) > 0 ? 'open' : 'flat') : sc ? 'wavy' : sad ? 'frown' : 'smile', w: mum ? 26 : 40, open: .3 } } });
  // kick: a leg shoots out from under the blanket
  const k = t > D.kick && t < D.kick + .75 ? S0((T2 - D.kick) / .75) : 0;
  if (k > .02) { shape(noodle([600, 1440], [lerp(620, 770, k), lerp(1400, 1120, k)], -30, 60, 54), { fill: P.pale }); push(); translate(lerp(624, 786, k), lerp(1380, 1084, k)); rotate(.42); shape(ell(0, 0, 50, 64), { fill: P.white }); for (let i = 0; i < 4; i++) shape(ell((i - 1.5) * 24, -62 + Math.abs(i - 1.5) * 5, 13, 15), { fill: P.white, lw: S.lw * .7 }); pop(); C.sweatLines(700, 1180, 170, 226, -1.1, .1, 3, 1); }
  push(); translate(0, 46 * seg(t, D.kick + .4, D.kick + .7) - 60 * k); quilt(0); pop();
  if (off) { // darkness, with a moonlit patch over him that slowly shrinks as it "invades"
    const inv = ss(seg(t, D.off, D.off + 5.5)), g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); const m = g.createRadialGradient(350, 1020, 120, 350, 1020, lerp(760, 520, inv)); m.addColorStop(0, 'rgba(8,8,10,.12)'); m.addColorStop(.55, `rgba(8,8,10,${lerp(.42, .58, inv)})`); m.addColorStop(1, `rgba(8,8,10,${lerp(.72, .88, inv)})`); g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
    if (open) { g.filter = 'blur(34px)'; g.fillStyle = 'rgba(6,6,8,.96)'; g.beginPath(); g.ellipse(790, 970, 190, 170, 0, 0, 7); g.fill(); g.filter = 'none'; for (const d of [-1, 1]) pieEye(790 + d * 58, 1010, 42, 60 * open, { lx: -.8, ly: .1, side: d }); }
  }
  const w = seg(t, D.mumble + .1, D.lost + 3); if (w > 0 && w < 1 && word) word('goodnight', lerp(600, 800, ss(w)), lerp(930, 640, ss(w)) + 10 * Math.sin(t * 2.4), lerp(58, 40, w), Math.min(1, w * 30) * (1 - ss(seg(w, .55, 1))), -.08 + .06 * Math.sin(t * 1.7));
}
// 12 ———— extreme close-up
export function shotTerror(t) {
  flat(); const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#121210'; g.fillRect(0, 0, 1080, 1920);
  const t0 = st('terror'), a = t - t0, z = lerp(3.2, 4.7, clamp(back(clamp(a / .22), 2.2), 0, 1.3)), sh = 4 * Math.sin(two(t) * 80);
  g.filter = 'blur(60px)'; g.fillStyle = 'rgba(150,147,138,.55)'; g.beginPath(); g.ellipse(430, 1000, 420, 620, 0, 0, 7); g.fill(); g.filter = 'none';
  const near = ss(seg(t, t0 + .7, t0 + 2)); for (const d of [-1, 1]) pieEye(lerp(920, 890, near) + d * 58, lerp(620, 660, near), 44, 62, { lx: -.7, ly: .4, side: d, lwk: .8 });
  if (t > t0 + .7) stroke(quad([lerp(870, 838, near), 760], [890, 800], [940, 752]), S.lw * 1.3, { line: P.white });
  push(); translate(450 + sh, 960); scale(z); C.hisHead({ turn: .2, brow: 'sad', browY: -6, hair: 'end', eyes: { type: 'wide', lx: t > t0 + .7 ? .9 : 0 }, mouth: { type: 'wavy', w: 66, dy: 4 }, sweat: [[-88, -46, 7], [-84, 60, 6], [84, 52, 7]] }); pop();
  const w = seg(t, t0 + .1, t0 + 1.7); if (w > 0 && word) word('goodnight', lerp(850, 735, ss(w)), lerp(800, 900, ss(w)), lerp(40, 58, w), Math.min(1, w * 6), .06 * Math.sin(t * 5));
}
// 13 ———— she is back; he asks without words
export function shotReturn(t) {
  const t0 = st('return'), a = t - t0, b = br(t), arr = ss(seg(t, t0, t0 + .55)), p1 = ss(seg(t, t0 + .55, t0 + .8)), p2 = ss(seg(t, t0 + 1.2, t0 + 1.4)), oh = a > 1.3;
  cam('living_open', () => R.living('open'), 540, 1010, 1 + .05 * seg(t, t0, t0 + 2.25));
  windowGuy(236, 1010, .98, { sq: .012 * b, face: { eyes: { lx: .8, ly: oh ? .6 : .2 }, brow: oh ? 'sad' : 'up', mouth: { type: oh ? 'o' : 'smile', w: .9 } } });
  shadow(300, 1462, 210, 28); shadow(lerp(960, 860, arr), 1452, 180, 24);
  push(); translate(300, 1450); scale(1.34); capeBack(); pop();
  const wx = lerp(980, 868, arr), step = arr < 1 ? Math.sin(two(t) * TAU * 3) * .3 : 0;
  C.wife({ x: wx, y: 1446, k: 1.32, sq: .008 * b, armL: { x: -104, y: -246, bend: 30, hand: 'fist' }, armR: { x: 60, y: -216, bend: -58, hand: 'fist', ang: Math.PI * .8 }, footL: { x: -22 - step * 40, y: -12 }, footR: { x: 26 + step * 40, y: -12 }, head: { turn: -.6, brow: 'flat', eyes: { lx: -.9, lid: oh ? .46 : .34 } } });
  C.suitcase({ x: wx - 154, y: 1452, k: 1.08, hh: 80, sq: -.014 * b, face: { eyes: { lx: -.8, ly: oh ? -.5 : -.2 }, brow: oh ? 'sad' : 'up', mouth: { type: oh ? 'o' : 'smile', w: .9 } } });
  const jab = .5 + .5 * Math.sin(two(t) * TAU * 2.5), ax = lerp(lerp(56, 178, p1), 196, p2) + 8 * jab * p1, ay = lerp(lerp(-214, -262, p1), -424, p2);
  C.man({ x: 300, y: 1450, k: 1.34, wear: 'pj', sq: .01 * b, lean: 12 * p1, armL: { x: -56, y: -214, bend: 40, hand: 'grab', ang: 0, over: true }, armR: { x: ax, y: ay, bend: -34, hand: p1 > .5 ? 'point' : 'grab', ang: p1 > .5 ? lerp(.3, -.28, p2) : Math.PI, over: true, flip: p1 <= .5 }, head: { turn: .7, rot: -.05 * p1, brow: 'up', eyes: { lx: .85, ly: p2 > .5 ? -.2 : .3 }, mouth: { type: p1 > .5 ? 'grin' : 'smile', w: 48 } } });
}
// 14 ———— the stare
export function shotStare(t) {
  flat(); const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#7D7A72'; g.fillRect(0, 0, 1080, 1920); for (let x = -20; x < 1100; x += 150) { g.fillStyle = 'rgba(255,253,245,.07)'; g.fillRect(x, 0, 56, 1920); }
  const z = 4.5 + .35 * seg(t, st('stare'), st('stare') + 1.25), tw = t > st('stare') + .8 ? 1 : 0; push(); translate(540, 940); scale(z); C.herHead({ turn: 0, brow: tw ? 'angry' : 'flat', browY: tw ? 2 : 0, eyes: { lx: 0, ly: .05, lid: .46 } }); pop();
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
  C.man({ x: 330, y: 1610, k: 1.22, wear: 'pj', hip: [0, -168], len: 160, sq: .008 * b, footL: { x: -78, y: 6, bend: -46, dir: -1 }, footR: { x: 78, y: 6, bend: 46, dir: 1 }, armL: { x: -34, y: -204, bend: 60, hand: 'grab', ang: .3, over: true }, armR: { x: 34, y: -196, bend: -60, hand: 'grab', ang: Math.PI - .3, over: true, flip: true }, head: { turn: .15, brow: 'flat', eyes: { lx: t > st('porch') + 2.6 ? .9 : 0, ly: t > st('porch') + 2.6 ? -.7 : .1, lid: .3 }, mouth: { type: 'flat', w: 40 } } });
  // iris
  const c = T.tx(330, 1230), p0 = st('porch'), r = t < p0 + 5.3 ? lerp(1500, 640, ss(seg(t, p0, p0 + 1.1))) : lerp(640, 0, ss(seg(t, p0 + 5.3, p0 + 6.1))); iris(lerp(540, c[0], ss(seg(t, p0 + 5.1, p0 + 5.8))), lerp(1060, c[1], ss(seg(t, p0 + 5.1, p0 + 5.8))), r);
}
// the sample's last card
export function shotEnd(t) {
  flat(); const t0 = st('end'), a = t - t0, b = br(t), g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0D0C0B'; g.fillRect(0, 0, 1080, 1920);
  const on = clamp(back(seg(t, t0 + .25, t0 + .5), 1.6), 0, 1.05);
  if (a > .06 && a < .3) for (const d of [-1, 1]) pieEye(540 + d * 58, 860, 42, 60 * seg(t, t0 + .06, t0 + .14), { lx: 0, ly: 0, side: d }); // something blinks in the dark
  if (on <= 0) return; const m = g.createRadialGradient(540, 820, 100, 540, 820, 900); m.addColorStop(0, '#3A3834'); m.addColorStop(1, '#0D0C0B'); g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.strokeStyle = P.paper; g.lineWidth = 6; g.beginPath(); g.roundRect(70, 250, 940, 1290, 30); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.roundRect(88, 268, 904, 1254, 22); g.stroke();
  const wv = Math.sin(two(t) * TAU * 1.5) * .32, sy = lerp(1560, 1450, clamp(on)); g.save(); g.beginPath(); g.rect(60, 740, 960, 777); g.clip();
  C.suitcase({ x: 480, y: sy + 60, k: 2.15, handle: false, sq: .02 * b, arm: { side: 1, x: 148, y: -268, bend: -24, ang: -1.3 + wv }, face: { eyes: { type: a > 1.2 && a < 1.32 ? 'shut' : 'open', ly: -.3 }, brow: 'up', cheeks: true, mouth: { type: 'grin', w: 1.1 } } }); g.restore();
  endText(on, t);
}
let endText = () => {}; export const setEnd = f => { endText = f; };
function iris(x, y, r) { const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0B0A09'; g.beginPath(); g.rect(0, 0, 1080, 1920); g.arc(x, y, Math.max(0, r), 0, TAU, true); g.fill(); }
export const FN = { end: shotEnd, window: shotWindow, profile: shotProfile, title: shotTitle, robbed: shotRobbed, blanket: shotBlanket, snooze: shotSnooze, fridge1: shotFridge1, fridge2: shotFridge2, shower: shotShower, drain: shotDrain, read: shotRead, dark: shotDark, terror: shotTerror, return: shotReturn, stare: shotStare, porch: shotPorch };
