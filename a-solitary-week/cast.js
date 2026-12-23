// cast.js: the people and the furniture of "A Solitary Week". Origin = ground between the feet, y down.
import * as T from './toon.js';
import { clamp, lerp, TAU, hash } from '/core/lib.js';
import { P, pieEye, brow, mouth, glove, shoe, ribbon, union } from './parts.js';
const { shape, stroke, ell, arc, spline, noodle, quad, push, pop, translate, rotate, scale, rr, rect, S, tx } = T;
export const G = { body: '#A5A299', bodyD: '#807D75', trou: '#5A5852', shirt: P.white };

// clip-space polygon fill (inside a shape's shade callback)
export function fl(pts, col) { const g = T.g, s = pts.map(p => tx(p[0], p[1])); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }
const SH = 'rgba(20,18,16,.2)';
// end direction of a noodle a→b with bend
const endAng = (a, b, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, cx = (a[0] + b[0]) / 2 - dy / L * bend, cy = (a[1] + b[1]) / 2 + dx / L * bend; return Math.atan2(b[1] - cy, b[0] - cx); };

// A face for furniture. s = half eye distance scale
export function face(x, y, s, o = {}) {
  push(); translate(x, y); if (o.rot) rotate(o.rot);
  const e = o.eyes || {}, ex = s * .52;
  for (const d of [-1, 1]) {
    pieEye(ex * d, 0, s * .34, s * .46, { ...e, side: d, lwk: .75 });
    if (o.brow) brow(ex * d, -s * .78 + (o.browY || 0), s * .62, o.brow, d);
  }
  if (o.nose !== false) shape(ell(0, s * .52, s * .16, s * .13), { fill: o.noseCol || P.ink, lw: S.lw * .6 });
  if (o.cheeks) for (const d of [-1, 1]) shape(ell(ex * d * 1.75, s * .72, s * .2, s * .13), { fill: 'rgba(20,18,16,.16)', stroke: false });
  const m = o.mouth || { type: 'smile' };
  mouth(0, s * (m.y ?? 1.02), s * (m.w ?? .9), m.type, m);
  pop();
}

// ———————— HIM ————————
export function hisHead(o = {}) {
  const f = o.turn ?? .5, fx = f * 26, e = o.eyes || {};
  // ear on the far side
  const es = f >= 0 ? -1 : 1;
  shape(ell(es * 68, 10, 17, 21), { fill: P.white }); stroke(arc(es * 69, 11, 8, 11, Math.PI * (es > 0 ? 1.2 : 1.9), Math.PI * (es > 0 ? 2.4 : 3.1), 8), S.lw * .55);
  // three hairs
  const h = o.hair || 'curl', hb = o.hairT || 0;
  if ((o.hairs ?? 3) > 0) for (let i = 0; i < (o.hairs ?? 3); i++) {
    const bx = -20 + i * 20, by = -82 + Math.abs(i - 1) * 4;
    const c = h === 'end' ? [[bx, by], [bx + (i - 1) * 7, by - 34], [bx + (i - 1) * 16, by - 74]]
      : h === 'dance' ? [[bx, by], [bx + Math.sin(hb + i) * 16, by - 26], [bx - Math.sin(hb + i) * 14, by - 52], [bx + Math.sin(hb + i + 1) * 14, by - 72]]
        : [[bx, by], [bx + 4, by - 26], [bx + 22, by - 32], [bx + 30, by - 14]];
    stroke(spline(c, false, 6), S.lw * .9);
  }
  // skull
  shape(spline([[0, -86], [44, -72], [66, -30], [70, 14], [60, 50], [30, 76], [0, 82], [-30, 76], [-60, 50], [-70, 14], [-66, -30], [-44, -72]], true, 7), {
    fill: P.white, shade: () => { fl(spline([[es * 78, -80], [es * 50, -20], [es * 52, 40], [es * 22, 90], [es * 100, 100]], true, 6), 'rgba(20,18,16,.10)'); }
  });
  // stubble on the side of the skull
  for (let i = 0; i < 7; i++) T.dot(es * (50 + (i % 3) * 5), -26 + i * 7, 1.6);
  // glasses + eyes
  const gy = -8, gx = [fx - 31, fx + 31];
  stroke([[fx - 8, gy - 4], [fx, gy - 9], [fx + 8, gy - 4]], S.lw * .85);
  stroke([[fx + es * 58, gy - 4], [es * 66, gy - 2]], S.lw * .85);
  gx.forEach((x, i) => {
    const d = i ? 1 : -1;
    shape(ell(x, gy, 29, 30), { fill: P.white, lw: S.lw * .95 });
    pieEye(x, gy + 1, e.type === 'wide' ? 18 : 17, 22, { ...e, side: d, lwk: .6 });
    if (o.brow) brow(x, gy - 44 + (o.browY || 0), 36, o.brow, d);
  });
  // mouth, then the nose over it
  const m = o.mouth || { type: 'smile' };
  mouth(fx * 1.15 + (m.x || 0), 48 + (m.dy || 0), m.w ?? 44, m.type, m);
  shape(ell(fx * 1.65, 20, 19, 15), { fill: P.white, lw: S.lw * .9 });
  if (o.sweat) for (const [sx, sy, r] of o.sweat) shape(spline([[sx, sy - r * 1.8], [sx + r, sy + r * .2], [sx, sy + r], [sx - r, sy + r * .2]], true, 5), { fill: P.white, lw: S.lw * .65 });
}

/* man({x,y,k,flip,rot, hip:[x,y], lean, len, head:{dx,dy,rot,...hisHead}, armL/armR:{x,y,bend,hand,ang,over,flip}, footL/footR:{x,y,bend,dir,ang}, wear:'cardi'|'pj'|'bare', legs:false}) */
export function man(o = {}) {
  push(); translate(o.x || 0, o.y || 0); if (o.rot) rotate(o.rot); const k = o.k ?? 1, sq = o.sq || 0; scale(k * (o.flip ? -1 : 1) * (1 - sq * .5), k * (1 + sq));
  const wear = o.wear || 'cardi', hip = o.hip || [0, -210], lean = o.lean || 0, len = o.len ?? 168;
  const neck = [hip[0] + lean, hip[1] - len];
  const top = wear === 'cardi' ? G.body : wear === 'bare' ? P.white : P.pale, low = wear === 'cardi' ? G.trou : top;
  const stripes = (x0, x1, y0, y1, step = 17) => { for (let x = x0; x < x1; x += step) stroke([[x, y0], [x, y1]], S.lw * .45, { line: G.bodyD, boil: .4 }); };
  // legs
  if (o.legs !== false) {
    const FL = o.footL || { x: -34, y: -14 }, FR = o.footR || { x: 34, y: -14 };
    const legs = [[[hip[0] - 22, hip[1] + 4], FL, -1], [[hip[0] + 22, hip[1] + 4], FR, 1]];
    if (o.crossed) legs.reverse();
    for (const [h, f, s] of legs) {
      const b = f.bend ?? s * 8;
      shape(noodle([lerp(h[0], f.x, .8), lerp(h[1], f.y, .8)], [f.x, f.y], 0, 17, 17), { fill: P.white, lw: S.lw * .8 });
      const e = [lerp(h[0], f.x, .9), lerp(h[1], f.y, .9)];
      shape(noodle(h, e, b, 46, 42), { fill: low });
      shoe(f.x - (f.dir ?? s) * 4, f.y + 8, f.dir ?? s, 1.45, f.ang || 0);
    }
    shape(ell(hip[0], hip[1] - 2, 44, 28), { fill: low });
  }
  // arms behind / torso / arms in front
  const sL = [neck[0] - 40, neck[1] + 34], sR = [neck[0] + 40, neck[1] + 34];
  const torso = spline([[neck[0] - 24, neck[1] + 6], [neck[0] - 50, neck[1] + 24], [hip[0] - 54, hip[1] - 40], [hip[0] - 50, hip[1] + 12], [hip[0], hip[1] + 20], [hip[0] + 50, hip[1] + 12], [hip[0] + 54, hip[1] - 40], [neck[0] + 50, neck[1] + 24], [neck[0] + 24, neck[1] + 6]], true, 7);
  const arm = (A, s0, s) => { const b = A.bend ?? s * 26, W = [A.x, A.y]; return { pts: noodle(s0, W, b, 38, 32), ang: A.ang ?? endAng(s0, W, b), W, A, s }; };
  const L = arm(o.armL || { x: neck[0] - 84, y: hip[1] + 10 }, sL, 1), R = arm(o.armR || { x: neck[0] + 84, y: hip[1] + 10 }, sR, -1);
  const hand = a => glove(a.W[0], a.W[1], a.ang, a.A.hand || 'open', a.A.k ?? 1.12, { flip: a.A.flip });
  const under = [L, R].filter(a => !a.A.over), over = [L, R].filter(a => a.A.over);
  under.filter(a => a.A.behind).forEach(hand);
  // neck
  if (o.neck !== false) shape(noodle([neck[0], neck[1] + 14], [neck[0] + (o.head?.dx || 0) * .5, neck[1] - 24], 0, 34, 32), { fill: P.white });
  union([torso, ...under.map(a => a.pts)], top);
  if (wear === 'cardi') {
    // shirt V, collar, placket, buttons, ribbed hem
    shape([[neck[0] - 25, neck[1] + 7], [neck[0] + (o.vx || 6), neck[1] + 82], [neck[0] + 25, neck[1] + 7]], { fill: P.white, lw: S.lw * .8 });
    stroke(quad([neck[0] + (o.vx || 6), neck[1] + 82], [hip[0] + 8, hip[1] - 50], [hip[0] + 4, hip[1] + 18]), S.lw * .75);
    for (const u of [.25, .6]) T.dot(lerp(neck[0] + 6, hip[0] + 8, u) + 9, lerp(neck[1] + 84, hip[1] + 12, u), 4.5);
    stroke(quad([hip[0] - 50, hip[1] - 6], [hip[0], hip[1] + 4], [hip[0] + 50, hip[1] - 6]), S.lw * .65);
  } else if (wear === 'pj') {
    for (let i = -2; i <= 2; i++) stroke(quad([neck[0] + i * 17, neck[1] + 14 + Math.abs(i) * 5], [(neck[0] + hip[0]) / 2 + i * 22, (neck[1] + hip[1]) / 2], [hip[0] + i * 19, hip[1] + 14]), S.lw * .5, { line: G.bodyD, boil: .4 });
    shape([[neck[0] - 26, neck[1] + 4], [neck[0] - 30, neck[1] + 34], [neck[0], neck[1] + 22]], { fill: P.pale, lw: S.lw * .7 }); shape([[neck[0] + 26, neck[1] + 4], [neck[0] + 30, neck[1] + 34], [neck[0], neck[1] + 22]], { fill: P.pale, lw: S.lw * .7 });
  }
  // head
  const drawHead = () => { const H = o.head || {}; push(); translate(neck[0] + (H.dx || 0), neck[1] - 78 + (H.dy || 0)); if (H.rot) rotate(H.rot); if (H.k) scale(H.k); hisHead(H); if (o.onHead) o.onHead(); pop(); };
  if (!o.headLast) drawHead();
  under.filter(a => !a.A.behind).forEach(hand);
  if (o.mid) o.mid();
  for (const a of over) { shape(a.pts, { fill: top }); push(); hand(a); pop(); }
  if (o.headLast) drawHead();
  pop();
}

// ———————— HER ————————
export function herHead(o = {}) {
  const f = o.turn ?? -.4, fx = f * 20, e = o.eyes || {};
  // bob: the back mass
  shape(spline([[0, -92], [56, -80], [86, -34], [88, 16], [100, 58], [66, 66], [40, 40], [-40, 40], [-66, 66], [-100, 58], [-88, 16], [-86, -34], [-56, -80]], true, 7), { fill: P.ink });
  shape(spline([[0, -60], [46, -44], [60, 0], [48, 44], [18, 70], [0, 74], [-18, 70], [-48, 44], [-60, 0], [-46, -44]], true, 7), { fill: P.white });
  // fringe
  shape(spline([[-64, -8], [-56, -52], [0, -74], [56, -52], [64, -8], [44, -30], [14, -38], [-16, -36], [-46, -28]], true, 6), { fill: P.ink });
  T.g.lineWidth = 1; stroke(arc(-26, -44, 34, 34, Math.PI * 1.12, Math.PI * 1.5, 8), S.lw * .7, { line: P.mid });
  const lid = e.lid ?? .42;
  for (const d of [-1, 1]) {
    pieEye(fx + d * 25, 4, 17, 22, { lx: e.lx ?? -.7, ly: e.ly ?? .15, type: e.type, lid, lidCol: G.body, lidTilt: e.tilt ? e.tilt * d : 0, side: d, lwk: .75 });
    for (let i = 0; i < 2; i++) stroke([[fx + d * (39 + i * 2), -6 + i * 9], [fx + d * (50 + i * 3), -13 + i * 10]], S.lw * .7);
    if (o.brow) brow(fx + d * 26, -26 + (o.browY || 0), 32, o.brow, d);
  }
  stroke(quad([fx * 1.5 - 5, 28], [fx * 1.5 + f * 12, 34], [fx * 1.5 + 5, 36]), S.lw * .75);
  const m = o.mouth || { type: 'lips' };
  if (m.type === 'lips') { shape(spline([[fx - 17, 53], [fx - 6, 48], [fx, 50], [fx + 6, 48], [fx + 17, 53], [fx, 60]], true, 6), { fill: P.dmid, lw: S.lw * .55 }); stroke(quad([fx - 19, 55], [fx, 50], [fx + 19, 55]), S.lw * .7); }
  else mouth(fx, 52, m.w ?? 34, m.type, m);
}
export function wife(o = {}) {
  push(); translate(o.x || 0, o.y || 0); const k = o.k ?? 1, sq = o.sq || 0; scale(k * (o.flip ? -1 : 1) * (1 - sq * .5), k * (1 + sq));
  const neck = [o.lean || 0, -368], FL = o.footL || { x: -22, y: -12 }, FR = o.footR || { x: 26, y: -12 };
  // legs and shoes
  for (const [hx, f, s] of [[-22, FL, -1], [22, FR, 1]]) {
    shape(noodle([hx, -190], [f.x, f.y], f.bend ?? 0, 20, 18), { fill: P.ink });
    push(); translate(f.x - s * 6, f.y + 6); rotate(f.ang || 0);
    shape(spline([[-16 * 1, 0], [-15, -16], [4, -24], [30, -18], [44, -4], [36, 6], [0, 6]].map(p => [p[0] * (f.dir ?? s), p[1]]), true, 6), { fill: G.bodyD }); pop();
  }
  const sL = [neck[0] - 34, neck[1] + 30], sR = [neck[0] + 34, neck[1] + 30];
  const A = (a, s0, s) => { const b = a.bend ?? s * 30, W = [a.x, a.y]; return { pts: noodle(s0, W, b, 22, 20), ang: a.ang ?? endAng(s0, W, b), W, a }; };
  const L = A(o.armL || { x: -60, y: -210, bend: 50, hand: 'fist' }, sL, 1), R = A(o.armR || { x: 62, y: -214, bend: -56, hand: 'fist', ang: Math.PI * .8 }, sR, -1);
  const drawArm = m => { shape(m.pts, { fill: P.ink }); glove(m.W[0], m.W[1], m.ang, m.a.hand || 'open', m.a.k ?? 1, { flip: m.a.flip }); };
  if (!o.folded) [L, R].filter(m => !m.a.over).forEach(drawArm);
  shape(noodle([neck[0], neck[1] + 16], [neck[0], neck[1] - 24], 0, 24, 24), { fill: P.white });
  const dress = spline([[neck[0] - 20, neck[1] + 4], [neck[0] - 44, neck[1] + 20], [-34, -262], [-62, -172], [-30, -164], [0, -170], [30, -164], [62, -172], [34, -262], [neck[0] + 44, neck[1] + 20], [neck[0] + 20, neck[1] + 4]], true, 7);
  shape(dress, { fill: G.body, shade: () => { for (let r = 0; r < 7; r++) for (let c = -3; c <= 3; c++) fl(ell(c * 27 + (r % 2) * 13, -348 + r * 30, 7.5, 7.5, 14), P.white); fl([[34, -380], [70, -380], [80, -150], [48, -150], [18, -262]], SH); } });
  for (const d of [-1, 1]) shape(spline([[neck[0], neck[1] + 10], [neck[0] + d * 22, neck[1] + 2], [neck[0] + d * 30, neck[1] + 18], [neck[0] + d * 12, neck[1] + 28]], true, 5), { fill: P.white, lw: S.lw * .75 });
  if (!o.headLast) { const H = o.head || {}; push(); translate(neck[0] + (H.dx || 0), neck[1] - 74 + (H.dy || 0)); if (H.rot) rotate(H.rot); herHead(H); pop(); }
  if (!o.folded) [L, R].filter(m => m.a.over).forEach(drawArm);
  if (o.folded) { // arms folded: elbows out, one glove tucked, one resting on the other arm
    const A1 = spline([sL, [-64, -282], [-26, -262], [34, -276]], false, 8), A2 = spline([sR, [64, -276], [22, -250], [-34, -266]], false, 8);
    shape(ribbon(A1, 23, 21), { fill: P.ink }); glove(28, -280, -.45, 'fist', .92);
    shape(ribbon(A2, 23, 21), { fill: P.ink }); stroke(spline([[52, -282], [22, -264], [-26, -278]], false, 6), S.lw * .5, { line: P.mid }); glove(-26, -266, Math.PI + .5, 'grab', .98, { flip: true });
  }
  pop();
}

// ———————— FURNITURE ————————
export function suitcase(o = {}) {
  push(); translate(o.x || 0, o.y || 0); const k = o.k ?? 1, sq = o.sq || 0; if (o.rot) rotate(o.rot); scale(k * (1 - sq * .5), k * (1 + sq));
  if (o.handle !== false) { const hh = o.hh ?? 92; for (const d of [-1, 1]) shape(rect(d * 34 - 5, -214 - hh + 8, 10, hh + 10), { fill: P.light, lw: S.lw * .8 }); shape(rr(-46, -214 - hh - 10, 92, 22, 10), { fill: P.dark, lw: S.lw * .8 }); }
  for (const d of [-1, 1]) { shape(ell(d * 54, -12, 16, 16), { fill: P.ink }); shape(ell(d * 54, -12, 5, 5), { fill: P.pale, stroke: false }); }
  if (o.arm) { const a = o.arm; shape(noodle([a.side * 78, -120], [a.x, a.y], a.bend ?? 20, 18, 17), { fill: P.ink }); glove(a.x, a.y, a.ang ?? -1.3, a.hand || 'wave', .95); }
  shape(rr(-80, -216, 160, 196, 24), { fill: G.body, shade: () => fl(rect(44, -220, 40, 210), SH) });
  for (const [cx, cy] of [[-80, -216], [80, -216], [-80, -20], [80, -20]]) { const sx = Math.sign(cx), sy = cy < -100 ? 1 : -1; shape([[cx - sx * 2, cy + sy * 34], [cx - sx * 34, cy + sy * 2], [cx - sx * 8, cy + sy * 4]], { fill: P.pale, lw: S.lw * .6 }); }
  face(0, -142, 50, { mouth: { type: 'smile', w: 1 }, ...o.face });
  pop();
}
// Bedside / floor lamp. h = height of the stem
export function lamp(o = {}) {
  push(); translate(o.x || 0, o.y || 0); const k = o.k ?? 1, h = o.h ?? 120, sq = o.sq || 0; scale(k * (1 - sq * .5), k * (1 + sq));
  const l = o.lean || 0, tip = [l, -h];
  if (o.table !== false && h < 200) shape(spline([[-34, 0], [-40, -22], [-18, -52], [-10, -74], [10, -74], [18, -52], [40, -22], [34, 0]], true, 6), { fill: G.bodyD });
  else { shape(noodle([0, -18], tip, l * .25, 16, 14), { fill: G.bodyD }); shape(spline([[-62, 0], [-56, -16], [0, -30], [56, -16], [62, 0]], true, 6), { fill: G.bodyD }); }
  if (h < 200) shape(noodle([0, -70], tip, l * .3, 14, 12), { fill: P.light, lw: S.lw * .8 });
  translate(tip[0], tip[1]); rotate(o.tilt ?? l * .004);
  stroke([[34, 14], [36, 54]], S.lw * .5); T.dot(36, 58, 6);
  shape(spline([[-46, -122], [0, -128], [46, -122], [62, -60], [86, 8], [40, 20], [0, 22], [-40, 20], [-86, 8], [-62, -60]], true, 6), { fill: o.lit ? P.white : P.light, shade: () => fl([[30, -140], [70, -140], [110, 40], [50, 40]], SH) });
  face(0, -62, 42, { mouth: { type: 'smile', w: .8 }, ...o.face });
  pop();
}
export function clock(o = {}) {
  push(); translate(o.x || 0, o.y || 0); const k = o.k ?? 1, sq = o.sq || 0; if (o.rot) rotate(o.rot); scale(k * (1 - sq * .75), k * (1 + sq));
  for (const d of [-1, 1]) { stroke([[d * 44, -30], [d * 66, -2]], S.lw * 2); shape(ell(d * 70, 0, 14, 9), { fill: P.ink }); }
  for (const d of [-1, 1]) { push(); translate(d * 62, -196); rotate(d * .62 + (o.ring || 0) * d); shape([...arc(0, 0, 40, 40, Math.PI, TAU, 16)], { fill: P.light }); shape(ell(0, -44, 8, 8), { fill: P.ink }); pop(); }
  stroke([[0, -200], [(o.ring || 0) * 60, -236]], S.lw * 1.2); shape(ell((o.ring || 0) * 60, -240, 11, 11), { fill: P.ink });
  shape(ell(0, -106, 98, 98), { fill: G.bodyD }); shape(ell(0, -106, 80, 80), { fill: P.white });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 70 : 66; stroke([[Math.cos(a) * r, -106 + Math.sin(a) * r], [Math.cos(a) * 75, -106 + Math.sin(a) * 75]], S.lw * (i % 3 ? .5 : .9)); }
  face(0, -124, 44, { mouth: { type: 'grin', w: .9 }, ...o.face });
  pop();
}
export function armchair(o = {}) {
  push(); translate(o.x || 0, o.y || 0); const k = o.k ?? 1, sq = o.sq || 0; scale(k * (1 - sq * .4), k * (1 + sq));
  for (const d of [-1, 1]) shape(rect(d * 128 - 14, -30, 28, 34), { fill: P.dark });
  shape(spline([[-140, -160], [-156, -330], [-110, -420], [0, -444], [110, -420], [156, -330], [140, -160]], true, 7), { fill: G.body, shade: () => fl(spline([[96, -450], [170, -330], [170, -150], [118, -150], [120, -330]], true, 5), SH) });
  if (o.face) face(o.fx ?? 0, o.fy ?? -336, 58, o.face);
  shape(rr(-120, -190, 240, 80, 34), { fill: P.light });
  shape(rr(-130, -120, 260, 98, 18), { fill: G.body });
  pop();
}
export function chairArms(o = {}) { // front arms, drawn over a sitter
  push(); translate(o.x || 0, o.y || 0); const k = o.k ?? 1; scale(k);
  for (const d of (o.sides || [-1, 1])) { shape(spline([[d * 118, -18], [d * 112, -170], [d * 118, -222], [d * 156, -240], [d * 194, -218], [d * 196, -170], [d * 180, -18]], true, 6), { fill: G.body }); shape(ell(d * 156, -196, 22, 22), { fill: P.light, lw: S.lw * .75 }); }
  pop();
}
// Pencil with a face. origin = eraser end, points along +x
export function pencil(o = {}) {
  push(); translate(o.x || 0, o.y || 0); rotate(o.ang || 0); const k = o.k ?? 1; scale(k, k * (o.flip ? -1 : 1));
  shape(rr(-6, -13, 26, 26, 9), { fill: P.dmid }); shape(rect(16, -14, 14, 28), { fill: P.light, lw: S.lw * .7 });
  shape(rect(30, -14, 118, 28), { fill: G.body }); stroke([[30, 5], [148, 5]], S.lw * .4);
  shape([[148, -14], [188, 0], [148, 14]], { fill: P.pale }); shape([[175, -5], [189, 0], [175, 5]], { fill: P.ink, lw: S.lw * .5 });
  if (o.face) { push(); translate(92, -3); rotate(-(o.ang || 0) * (o.flip ? -1 : 1) * (o.upright ? 1 : 0)); face(0, -6, o.face.s ?? 19, { nose: false, mouth: { type: 'o', w: .9, y: .82 }, ...o.face }); pop(); }
  pop();
}
export const sweatLines = (x, y, r0, r1, a0, a1, n = 4, lw = 1) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0); stroke([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], S.lw * lw); } };
