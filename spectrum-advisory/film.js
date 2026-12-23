// Spectrum Advisory Group – 66 s explainer. Every frame is a pure function of time: draw(t).
// Beat grid: 72 BPM, bar lines every 3.333 s from 0; the line pulls straight on 20.0 s.
// The voiceover sets the pace: section starts are in voices/lines.json, word times in voices/words_raw.json, and every cue below sits on its word.
const W = 1080, H = 1920, DUR = 65.5;
const C = { cream: '#f6f5f1', ink: '#1d2126', gold: '#c4a46e', lg: '#dcc28c', dg: '#8a672e', beige: '#eae3d5', grey: '#474c55', white: '#ffffff', lit: '#efe0bd', faint: '#e2dac8' };
let ctx; const IMG = {};

/* ---------- helpers ---------- */
const cl = x => Math.max(0, Math.min(1, x)), sg = (t, a, d) => cl((t - a) / d), mix = (a, b, k) => a + (b - a) * k;
const out = x => 1 - (1 - x) ** 4, inn = x => x ** 3, io = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, soft = x => x * x * (3 - 2 * x);
const back = x => { const c = 1.15; return x <= 0 ? 0 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const PC = new Map(), probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
const pth = d => { let p = PC.get(d); if (!p) { probe.setAttribute('d', d); p = { p: new Path2D(d), len: probe.getTotalLength() }; if (PC.size > 4000) PC.clear(); PC.set(d, p); } return p; };
function S(d, c = C.ink, w = 9, r = 1, f = null) { // stroke a path, r = how much of it is drawn
  if (r <= 0) return; const p = pth(d); if (f) { ctx.fillStyle = f; ctx.fill(p.p); }
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(r < 1 ? [p.len * r, p.len * 3] : []); ctx.stroke(p.p); ctx.setLineDash([]);
}
const L = (x1, y1, x2, y2, c, w, r) => S(`M${x1} ${y1} L${x2} ${y2}`, c, w, r);
function R(x, y, w, h, c, sw, f) { if (f) { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); } if (c) { ctx.strokeStyle = c; ctx.lineWidth = sw; ctx.lineJoin = 'round'; ctx.strokeRect(x, y, w, h); } }
function T(x, y, s, t, c = C.ink, al = 'center', font = 'Ser') { ctx.font = `${s}px ${font}`; ctx.textAlign = al; ctx.fillStyle = c; ctx.fillText(t, x, y); }
function G(fn, { x = 0, y = 0, s = 1, r = 0, a = 1, ox = 0, oy = 0 } = {}) { if (a <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x + ox, y + oy); if (r) ctx.rotate(r); ctx.scale(s, s); ctx.translate(-ox, -oy); fn(); ctx.restore(); }
function clip(x, y, w, h, fn) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); }
// headline line that rises out of its own baseline, and leaves upwards
function rise(t, tin, tout, x, y, s, txt, c, al, font, d = .9) {
  const p = out(sg(t, tin, d)), q = inn(sg(t, tout, .42)); if (p <= 0 || q >= 1) return;
  clip(-60, y - s * 1.02, W + 120, s * 1.36, () => T(x, y + (1 - p) * s * 1.35 - q * s * 1.4, s, txt, c, al, font));
}

/* ---------- residents (100 x 92 window) ---------- */
const life = {
  cat: (t, c) => { const k = Math.sin(t * 2.6) * 7; S('M34 92 C28 66 36 52 46 48 L43 30 L53 38 L63 38 L73 30 L70 50 C78 60 78 78 74 92', c, 5); S(`M74 86 C90 86 ${92 + k} 70 ${86 + k} 62`, c, 5); },
  plant: (t, c) => { S('M36 70 H66 L62 92 H40 Z', c, 5); G(() => { S('M51 70 V44', c, 5); S('M51 56 C36 54 32 42 34 34 C46 36 52 44 51 56', c, 5); S('M51 50 C64 48 70 36 68 26 C56 28 50 38 51 50', c, 5); }, { r: Math.sin(t * 1.7) * .05, ox: 51, oy: 70 }); },
  nani: (t, c) => G(() => { circ(50, 42, 15, c); circ(66, 30, 6, c); S('M22 92 C24 70 38 63 50 63 C62 63 76 70 78 92', c, 5); }, { r: Math.sin(t * 1.9 + 1) * .035, ox: 50, oy: 92 }),
  man: (t, c) => G(() => { circ(50, 40, 15, c); S('M20 92 C22 68 38 61 50 61 C62 61 78 68 80 92', c, 5); S('M36 34 C42 24 58 24 64 34', c, 5); }, { r: Math.sin(t * 1.6 + 2) * .035, ox: 50, oy: 92 }),
};
function circ(x, y, r, c, w = 5, f) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (f) { ctx.fillStyle = f; ctx.fill(); } if (c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } }

/* ---------- roots ---------- */
const ROOT = [['M0 8 C0 120 -4 200 12 330', 0], ['M-116 8 C-120 90 -220 118 -330 178', .05], ['M116 8 C120 90 230 124 340 184', .05], ['M0 60 C-6 120 -90 150 -150 196 C-210 232 -240 262 -262 300', .2], ['M0 60 C6 120 80 160 130 196 C200 226 250 262 270 306', .2], ['M-120 176 C-160 196 -178 232 -196 262', .55], ['M130 196 C170 220 190 250 206 284', .55]];
function roots(cx, y, s, p, c = C.gold, w = 9) { G(() => ROOT.forEach(([d, o]) => S(d, c, w / s, soft(cl((p - o) / (1 - o))))), { x: cx, y, s }); }

/* ---------- the old society building: 640 wide, ground at 0 ---------- */
const WHO = { '00': ['man', 1.75], '01': ['plant', 1.55], '10': ['nani', 2.0], '11': ['cat', 2.25], '02': ['nani', 3.75], '12': ['man', 4.05], '21': ['nani', 4.4] };
const ASK = { '00': 5.05, '02': 7.1, '10': 8.8, '12': 11.05, '21': 12.72 };
function oldB(t0) { const real = t0, t = t0 / 1.5;
  S('M0 0 V-710 H640 V0', C.ink, 9, soft(sg(t, -.25, 1.05)));
  L(320, -710, -25, -710, C.ink, 9, out(sg(t, .45, .5))); L(320, -710, 665, -710, C.ink, 9, out(sg(t, .45, .5)));
  S('M245 -710 V-760 H395 V-710', C.ink, 9, soft(sg(t, .7, .4)));
  for (let f = 0; f < 3; f++) for (let i = 0; i < 3; i++) {
    const x = 50 + i * 210, y = -665 + f * 172, k = f + '' + i, d = .35 + (2 - f) * .13 + i * .06, p = out(sg(t, d, .45)); if (p <= 0) continue;
    const lit = ASK[k] ? soft(sg(real, ASK[k] - .15, .4)) : 0;
    G(() => {
      if (lit) { ctx.save(); ctx.globalAlpha *= lit; R(x, y, 120, 100, null, 0, C.lit); ctx.restore(); }
      const w = WHO[k], q = w ? back(sg(real, w[1], .7)) : 0;
      clip(x, y, 120, 100, () => { if (q < 1) L(x + 60, y, x + 60, y + 100, C.grey, 5, 1 - cl(q * 2)); if (q > 0) G(() => life[w[0]](real, C.ink), { x: x + 10, y: y + 8 + (1 - q) * 100 }); });
      R(x, y, 120, 100, C.grey, 5);
    }, { a: p, s: mix(.8, 1, p), ox: x + 60, oy: y + 50 });
    L(x + 60, y + 122, x - 18, y + 122, C.ink, 9, p); L(x + 60, y + 122, x + 138, y + 122, C.ink, 9, p);
  }
  const p = out(sg(t, .3, .45)); G(() => { R(50, -145, 120, 80, C.grey, 5); R(470, -145, 120, 80, C.grey, 5); }, { a: p });
  S('M255 0 V-150 H385 V0', C.ink, 9, soft(sg(t, .2, .5)));
  L(672, -10, 672, -600, C.gold, 9, soft(sg(t, .8, .7)));
}

/* ---------- speech bubbles ---------- */
function bub(x, y, w, lines, tx, ty, f, tc) {
  const h = 58 + lines.length * 50, r = 30, up = ty < y, bx = Math.max(x + 50, Math.min(x + w - 90, tx - 20));
  S(`M${x + r} ${y} ` + (up ? `H${bx} L${tx} ${ty} L${bx + 40} ${y} ` : '') + `H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} ` + (!up ? `H${bx + 40} L${tx} ${ty} L${bx} ${y + h} ` : '') + `H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`, C.ink, 7, 1, f);
  lines.forEach((s, i) => T(x + w / 2, y + 68 + i * 50, 46, s, tc));
}
const BUB = [[40, 560, 450, ['How much area', 'will I get?'], 262, 1078, C.white, C.ink, '00'], [560, 660, 470, ['Which developer', 'do we trust?'], 822, 1078, C.white, C.ink, '02'],
  [26, 1470, 412, ['Where do we live', 'until it’s ready?'], 262, 1384, C.ink, C.cream, '10'], [646, 1470, 404, ['What if the', 'work stalls?'], 822, 1384, C.ink, C.cream, '12'], [300, 1705, 480, ['When do we', 'get the keys?'], 545, 1616, C.gold, C.ink, '21']];

/* ---------- the gold line: tail > knot > tail, resampled evenly ---------- */
const K = [580, 1230], NP = 1300, KN = (() => {
  const r = 385, n = 900, k = []; for (let i = 0; i <= n; i++) {
    const u = i / n, t = u * Math.PI * 2 * 11, e = Math.min(1, Math.sin(Math.PI * u) * 2.2);
    const q = .50 + .13 * Math.sin(t * .37 + 1), mx = .42 * Math.sin(t * .29 + .6) + .12 * Math.sin(t * .71), my = .40 * Math.cos(t * .23 + .2) + .10 * Math.cos(t * .53);
    k.push([K[0] + r * (mx * e + q * Math.cos(t) * (1 + .35 * Math.sin(t * .19)) * (.35 + .65 * e)), K[1] + r * (my * e + q * Math.sin(t) * (1 - .3 * Math.sin(t * .27)) * (.35 + .65 * e))]);
  }
  const ext = (a, b, s) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + (a[0] - b[0]) / l * s, a[1] + (a[1] - b[1]) / l * s]; };
  const bz = (a, b, c, d) => Array.from({ length: 80 }, (_, i) => { const u = i / 79, v = 1 - u; return [0, 1].map(j => v ** 3 * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * c[j] + u ** 3 * d[j]); });
  const all = [...bz([-20, 1760], [260, 1760], ext(k[0], k[3], 260), k[0]).map(p => [...p, 0]), ...k.map((p, i) => [...p, Math.min(1, Math.sin(Math.PI * i / n) * 3)]), ...bz(k[n], ext(k[n], k[n - 3], 260), [860, 1760], [1100, 1760]).map(p => [...p, 0])];
  const acc = [0]; for (let i = 1; i < all.length; i++) acc.push(acc[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
  const res = []; let j = 0; for (let i = 0; i < NP; i++) { const s = acc.at(-1) * i / (NP - 1); while (j < acc.length - 2 && acc[j + 1] < s) j++; const f = (s - acc[j]) / (acc[j + 1] - acc[j] || 1); res.push([0, 1, 2].map(m => mix(all[j][m], all[j + 1][m], f))); }
  return res;
})();
const LY = 1240;
function goldLine(t) {
  const g = .17 * out(sg(t, 15.4, 1.5)) + .16 * out(sg(t, 16.8, 1.3)) + .17 * out(sg(t, 18.0, 1.3)); if (g <= 0) return;
  const i0 = Math.round((.5 - g) * (NP - 1)), i1 = Math.round((.5 + g) * (NP - 1));
  const tight = 1.16 - .08 * out(sg(t, 16.8, .8)) - .08 * out(sg(t, 18.0, .9)) - .10 * soft(sg(t, 18.6, .6)), rot = (t - 15.4) * .045, co = Math.cos(rot), si = Math.sin(rot), T0 = sg(t, 18.95, 1.1);
  const pl = Math.max(0, t - 20.02), amp = pl > 0 ? 34 * Math.exp(-pl * 4.5) * Math.sin(pl * 34) : 0;       // plucked string as it snaps taut
  const y = mix(LY, 400, io(sg(t, 27.95, .95)));
  ctx.beginPath();
  for (let i = i0; i <= i1; i++) {
    const u = i / (NP - 1), [a, b, e] = KN[i], dx = (a - K[0]) * tight, dy = (b - K[1]) * tight, kx = mix(a, K[0] + dx * co - dy * si, e), ky = mix(b, K[1] + dx * si + dy * co, e);
    const s = io(cl(T0 * 1.45 - .45 * (1 - Math.abs(2 * u - 1)))), px = mix(kx, -30 + 1140 * u, s), py = mix(ky, y + amp * Math.sin(Math.PI * u), s);
    i === i0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.strokeStyle = C.gold; ctx.lineWidth = mix(8, 10, sg(t, 19.7, .5)); ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke();
}

/* ---------- logo: the sprout is drawn on through a brush mask, letters rise ---------- */
const BR = [['M548 1375 C525 1290 512 1200 505 1080 C500 980 500 920 512 850 C528 750 550 680 580 620 C640 490 740 360 900 258', 0, .5, 84], ['M500 1000 C490 900 420 760 330 665 C290 630 260 608 224 592', .28, .52, 74],
  ['M400 862 C270 862 190 810 150 730 C105 640 110 570 60 500 L26 464 C90 462 180 465 250 485 C360 520 420 590 445 670 C460 720 460 745 462 780', .42, .84, 82], ['M560 670 C540 590 525 520 530 450 C540 340 620 240 720 190 C840 135 950 110 1064 30 C1070 140 1065 250 1035 360 C1000 470 930 560 850 605 C780 645 710 668 634 672', .4, .92, 86],
  ['M530 1230 C535 1130 580 1040 660 970 C720 915 790 885 860 882 C960 880 1020 930 1080 1012 C1010 1035 940 1025 890 995 C840 965 810 945 730 940', .24, .74, 80], ['M568 1072 C580 900 610 720 680 580 C740 460 810 370 884 298', .6, .97, 48], ['M624 1330 C608 1270 605 1220 610 1170 C620 1090 670 1010 752 956', .6, .92, 50]];
const off = document.createElement('canvas'); off.width = 1113; off.height = 1400;
function sprout(img, x, y, s, p = 1) {
  if (p <= 0) return; let src = IMG[img];
  if (p < 1) {
    const o = off.getContext('2d'), main = ctx;
    BR.forEach(([d, a, b, w], i) => { const v = soft(cl((p - a) / (b - a))); if (!v) return; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, 1113, 1400); ctx = o; S(d, '#000', w + 16, v); ctx = main; o.globalCompositeOperation = 'source-in'; o.drawImage(IMG['sprout-parts'], 1113 * i, 0, 1113, 1400, 0, 0, 1113, 1400); ctx.drawImage(off, x, y, 1113 * s, 1400 * s); });
    return;
  }
  ctx.drawImage(src, x, y, 1113 * s, 1400 * s);
}
const LT = [[0, 184], [255, 433], [501, 669], [726, 934], [982, 1173], [1234, 1411], [1481, 1675], [1756, 1999]], LT2 = [[245, 333], [371, 457], [487, 574], [610, 624], [664, 741], [774, 869], [909, 982], [1015, 1097], [1184, 1275], [1317, 1391], [1427, 1521], [1561, 1642], [1686, 1760]];
function wordmark(img, x, y, k, t, t1, t2) {
  const row = (cols, y0, y1, t0, st) => cols.forEach(([a, b], i) => { const p = out(sg(t, t0 + i * st, .8)); if (p <= 0) return; const h = y1 - y0 + 6; clip(x + (a - 3) * k, y + (y0 - 3) * k, (b - a + 6) * k, h * k, () => ctx.drawImage(IMG[img], a - 3 < 0 ? 0 : a - 3, y0 - 3, Math.min(2000 - Math.max(0, a - 3), b - a + 6), h, x + Math.max(0, a - 3) * k, y + (y0 - 3 + (1 - p) * h * 1.05) * k, Math.min(2000 - Math.max(0, a - 3), b - a + 6) * k, h * k)); });
  row(LT, 1237, 1486, t1, .045); row(LT2, 1578, 1684, t2, .022);
}
const spIn = (x, y, k) => [x + 566.7 * k, y - 14.2 * k, .79 * k];     // where the sprout sits inside the lockup

/* ---------- crane and floors ---------- */
const FH = 270, GY = 1730, FL = [[1, 'Feasibility', C.white, 62, 32.5], [2, 'Consensus', C.beige, 62, 34.17], [3, 'Developer selection', C.white, 62, 36.67], [4, 'Commercial and legal structuring', C.beige, 46, 39.17]];
function floorBox(i, t, y, plain = 0) {
  const [n, name, f, s, land] = FL[i]; ctx.fillStyle = f; ctx.fillRect(120, y, 840, FH);
  G(() => { T(172, y + 106, 84, n, C.dg, 'left'); T(250, y + 100, s, name, C.ink, 'left'); for (let k = 0; k < 5; k++) { const on = soft(sg(t, land + .12 + k * .11, .35)); if (on) { ctx.save(); ctx.globalAlpha *= on; R(172 + k * 152, y + 158, 128, 74, null, 0, C.lit); ctx.restore(); } R(172 + k * 152, y + 158, 128, 74, C.gold, 5); } }, { a: 1 - plain });
  R(120, y, 840, FH, C.ink, 9);
}
function crane(t, plain) {
  const DD = [1.95, 1.4, 1.5, 1.4], UP = .7;
  FL.forEach(([, , , , land], i) => {
    const D = DD[i], slot = GY - FH * (i + 1), t0 = land - D; if (t < t0) return;
    const a = sg(t, t0, D), dx = 1130 * (1 - out(cl(a / .62))), top = mix(Math.min(610, slot - 30), slot, soft(cl((a - .36) / .64)) ** 1.6), sw = a < 1 ? (.05 * Math.sin(a * 9) * (1 - a) - dx / 1130 * .10) : 0;
    const b = t - land, up = b > 0 ? sg(t, land + .05, UP) : 0, bounce = FL.reduce((s, q, j) => { const e = t - q[4]; return j >= i && e > 0 && e < .5 ? s + 6 * Math.exp(-e * 10) * Math.sin(e * 28) : s; }, 0);
    const y = top + bounce;
    if (up < 1) {                                                                                     // rig: trolley on the gold jib, cable, hook, sling
      const rx = 540 + dx - inn(up) * 900, hy = y - 118 - up * 60;
      ctx.save(); L(rx, 400, rx, hy - 26, C.gold, 7); R(rx - 34, 390, 68, 20, C.gold, 7, C.cream); S(`M${rx} ${hy} V${hy - 6} a14 14 0 1 0 -14 -14`, C.gold, 7);
      if (up === 0) G(() => S(`M170 ${y - 4} L540 ${y - 118} L910 ${y - 4}`, C.gold, 7), { x: dx, r: sw, ox: 540, oy: y - 118 }); ctx.restore();
    }
    G(() => floorBox(i, t, y, i === 3 ? plain : 0), { x: dx, r: sw, ox: 540, oy: y - 118 });
    if (b > 0 && b < .6) { const p = out(b / .6); [[-1, 120], [1, 960]].forEach(([s, x]) => [[0, 1], [-.42, .8], [.42, .7]].forEach(([an, l]) => { const yy = slot + FH - 14, d0 = 26 + 60 * p, d1 = d0 + 44 * l * (1 - p); ctx.save(); ctx.globalAlpha *= 1 - p * .6; L(x + s * d0 * Math.cos(an), yy + d0 * Math.sin(an) * .7 - 14, x + s * d1 * Math.cos(an), yy + d1 * Math.sin(an) * .7 - 14, C.gold, 7, 1 - p > .03 ? 1 : 0); ctx.restore(); })); }
  });
}

/* ---------- scene 6: the terms ---------- */
const TERMS = [['corpus', 'Corpus', 41.55], ['rent', 'Transit rent', 42.15], ['area', 'Area benefits', 43.26], ['guarantee', 'Bank guarantees', 44.46], ['timeline', 'Timelines', 45.77], ['safeguard', 'Safeguards', 46.68]];
function terms(t) {
  rise(t, 40.4, 99, 80, 250, 84, '4', C.dg, 'left'); rise(t, 40.45, 99, 146, 246, 50, 'Commercial and legal structuring', C.dg, 'left');
  rise(t, 40.55, 99, 80, 372, 84, 'The terms we help', C.ink, 'left'); rise(t, 40.68, 99, 80, 470, 84, 'you negotiate', C.ink, 'left');
  TERMS.forEach(([ic, name, on], i) => {
    const x = 80 + (i % 2) * 480, y = 580 + Math.floor(i / 2) * 410, p = out(sg(t, 40.25 + i * .09, .8)), l = soft(sg(t, on, .4)), e = t - on, k = e > 0 ? 1 + .10 * Math.exp(-e * 4.5) * Math.sin(Math.min(e, .7) * 9) : 1;
    G(() => { R(x, y, 440, 340, null, 0, C.cream); if (l) { ctx.save(); ctx.globalAlpha *= l; R(x, y + 340 * (1 - l), 440, 340 * l, null, 0, C.lit); ctx.restore(); } R(x, y, 440, 340, C.ink, 9); L(x, y + 366, x + 440, y + 366, C.ink, 11);
      G(() => { const s = 160 * k; ctx.drawImage(IMG['ic-' + ic], x + 220 - s / 2, y + 124 - s / 2, s, s); }, { a: mix(.55, 1, l) }); T(x + 220, y + 284, 51, name, C.ink); }, { a: p, s: mix(.82, 1, p), ox: x + 220, oy: y + 170 });
  });
}

/* ---------- scene 7: the new tower (ground at 0) ---------- */
const NEW = { '02': ['nani', 51.4], '10': ['plant', 49.7], '22': ['man', 50.2], '40': ['cat', 50.6], '52': ['nani', 50.9], '63': ['man', 51.2] };
function tower(t) {
  const HH = 1010, on = (f, x) => 49.3 + ((f * 7 + x * 3) % 11) * .24;
  R(0, -HH, 420, HH, C.ink, 10); R(420, -HH + 230, 190, HH - 230, C.ink, 10);
  const win = (x, y, w, h, lit, t0, who, s, ox, oy) => { const l = lit ? soft(sg(t, t0, .5)) : 0; if (l) { ctx.save(); ctx.globalAlpha *= l; R(x, y, w, h, null, 0, C.lit); ctx.restore(); }
    if (who) { const q = back(sg(t, who[1], .7)); if (q > 0) clip(x, y, w, h, () => G(() => life[who[0]](t, C.ink), { x: x + ox, y: y + oy + (1 - q) * h, s })); } R(x, y, w, h, C.grey, 5); };
  for (let f = 0; f < 8; f++) {
    const y = -HH + 42 + f * 112;
    [[34, '0'], [302, '2']].forEach(([x, k]) => win(x, y, 84, 66, (f * 3 + x) % 4 !== 1, f === 3 && k === '0' ? 0 : on(f, x), NEW[f + k], .66, 9, 5));
    win(160, y + 26, 100, 40, f % 3 !== 1, on(f, 5)); L(210, y + 26, 210, y + 66, C.grey, 5); L(148, y + 72, 272, y + 72, C.ink, 9);
    if (f > 1) win(470, y + 16, 90, 60, f % 2, on(f, 9), NEW[f + '3'], .6, 15, 2);
  }
  S('M160 0 V-88 H260 V0', C.ink, 9); L(446, -HH + 30, 446, -HH + 195, C.gold, 9); L(640, -690, 640, -10, C.gold, 9);
}

/* ---------- the film ---------- */
function drift(t, a, b, z, cx, cy, fn) { G(fn, { s: 1 + z * sg(t, a, b - a), ox: cx, oy: cy }); }
const lerpCam = (z0, z1, k) => Math.exp(mix(Math.log(z0), Math.log(z1), k));
const RS = [352.4, 404.4, .12375], TX = 215, TY = 1590;             // roof sprout, tower origin
function s12(t) { // 0–6 s: old building, then the questions
  const k = soft(soft(sg(t, 2.85, 1.75))), pre = 1 + .03 * soft(sg(t, 0, 4));
  drift(t, 4.2, 15.6, .045, 540, 1150, () => {
    G(() => { G(() => {
      L(320, 0, -160, 0, C.ink, 10, out(sg(t, -.45, 1.2))); L(320, 0, 800, 0, C.ink, 10, out(sg(t, -.45, 1.2)));
      roots(320, 0, 1.15, sg(t, 1.1, 2.0)); oldB(t);
    }, { s: pre, ox: 320, oy: -300 }); }, { x: mix(220, 110, k), y: mix(1430, 1930, k), s: mix(1, 1.35, k) });
    BUB.forEach(([x, y, w, l, tx, ty, f, tc, key], i) => {
      const p = back(sg(t, ASK[key], .6)), q = inn(sg(t, 14.15 + i * .05, .68)); if (p <= 0 || q >= 1) return;
      const cx = x + w / 2, cy = y + 80;
      G(() => G(() => bub(x, y, w, l, tx, ty, f, tc), { s: p, ox: tx, oy: ty }), { x: (K[0] - cx) * q, y: (K[1] - cy) * q, s: 1 - .97 * q, r: q * (i % 2 ? .9 : -.9), ox: cx, oy: cy });
    });
  });
  rise(t, -1, 2.8, 540, 300, 112, 'Your building'); rise(t, -1, 2.87, 540, 428, 112, 'has a history.');
  rise(t, 3.25, 14.3, 540, 250, 92, 'Everyone in it'); rise(t, 3.95, 14.37, 540, 356, 92, 'has a question.');
}
function s4(t) { // logo and who it is for
  const k = 860 / 2000, X = 110, Y = 170, ly = mix(LY, 400, io(sg(t, 27.95, .95))), q = inn(sg(t, 28.2, .55));
  clip(0, 0, W, ly, () => G(() => {
    const [sx, sy, s] = spIn(X, Y, k); sprout('sprout-dark', sx, sy, s, sg(t, 20.15, 1.9)); wordmark('logo-dark', X, Y, k, t, 20.2, 20.85);
    rise(t, 22.05, 99, 540, 1010, 58, 'Independent guidance', C.grey); rise(t, 23.2, 99, 540, 1084, 58, 'through redevelopment', C.grey);
  }, { a: 1 - q, y: -160 * inn(sg(t, 27.95, .85)) }));
  [['ic-society', 'Housing', 'societies', 24.85], ['ic-landowner', 'Landowners', '', 26.08], ['ic-family', 'Families', '', 26.93]].forEach(([ic, a, b, t0], i) => {
    const x = 200 + i * 340, p = back(sg(t, t0, .65)), o = inn(sg(t, 27.9 + i * .06, .5));
    G(() => { G(() => { circ(x, 1450, 104, null, 0, C.ink); ctx.drawImage(IMG[ic], x - 62, 1388, 124, 124); }, { s: p, ox: x, oy: 1450 }); const v = out(sg(t, t0 + .12, .7)); G(() => { T(x, 1630, 52, a); if (b) T(x, 1690, 52, b); }, { a: v, y: 24 * (1 - v) }); }, { a: 1 - o, y: 240 * o });
  });
}
function s5(t) { // floors land, then the camera pushes into floor 4
  const k = soft(soft(sg(t, 39.5, 1.35))), z = lerpCam(1, 7.6, k), py = GY - FH * 4 + FH / 2, Fy = (7.6 * py - 960) / 6.6;
  G(() => {
    L(540, GY, 30, GY, C.ink, 10, out(sg(t, 28.75, 1))); L(540, GY, 1050, GY, C.ink, 10, out(sg(t, 28.75, 1))); roots(540, GY, .95, sg(t, 29.0, 2.2));
    if (t > 29.3) L(-30, 400, 1110, 400, C.gold, 10); crane(t, soft(sg(t, 39.6, .5)));
  }, { s: z, ox: 540, oy: Fy });
  rise(t, 28.75, 39.45, 540, 230, 84, 'With you from first'); rise(t, 29.35, 39.52, 540, 330, 84, 'exploration to handover');
}
function s7(t) { // pull back out of a lit window of the finished tower
  const Z = 30, wc = [TX + 76, TY - 1010 + 42 + 336 + 33], k = soft(soft(sg(t, 47.7, 1.7))), z = lerpCam(Z, 1, k), Fx = (Z * wc[0] - 540) / (Z - 1), Fy = (Z * wc[1] - 960) / (Z - 1);
  drift(t, 49.4, 57.5, .025, 540, 1000, () => G(() => {
    L(60, TY, 1020, TY, C.ink, 10); roots(540, TY, .88, 1, C.faint); roots(540, TY, .88, sg(t, 54.85, 1.3), C.gold, 9 + 2 * Math.sin(Math.PI * sg(t, 54.85, 1.6)));
    ctx.save(); ctx.translate(TX, TY); tower(t); ctx.restore();
    if (z > 1.5) { const a = soft(cl((Math.log(z) - Math.log(2.2)) / 1.4)); clip(TX + 34, wc[1] - 33, 84, 66, () => G(() => { R(TX + 34, wc[1] - 33, 84, 66, null, 0, C.beige); G(() => terms(t), { x: wc[0] - 540 / Z, y: wc[1] - 960 / Z, s: 1 / Z }); }, { a })); R(TX + 34, wc[1] - 33, 84, 66, C.grey, 5); }
    const g = sg(t, 53.5, 1.4); if (t < 56.3) sprout('sprout-dark', ...RS, g);
    const p = back(sg(t, 52.42, .6)); if (p > 0) G(() => bub(618, 468, 420, ['We have the keys!'], 586, 650, C.gold, C.ink), { s: p, ox: 586, oy: 650 });
  }, { s: z, ox: Fx, oy: Fy }));
  rise(t, 51.0, 53.1, 540, 240, 88, 'We stay until'); rise(t, 51.75, 53.16, 540, 344, 88, 'you have the keys.');
  rise(t, 49.35, 56.3, 540, 120, 48, '5  Execution and handover', C.dg); rise(t, 53.55, 56.3, 540, 240, 104, 'New building.'); rise(t, 54.88, 56.36, 540, 358, 104, 'Same roots.', C.dg);
}
function s8(t) { // the roof sprout becomes the logo; contact details hold still
  const k = .4, X = 140, Y = 220, m = soft(soft(sg(t, 56.3, 1.4))), [ex, ey, es] = spIn(X, Y, k), dz = 1 + .025 * sg(56.3, 49.4, 8.1);
  const x0 = 540 + (RS[0] - 540) * dz, y0 = 1000 + (RS[1] - 1000) * dz, sx = mix(x0, ex, m), sy = mix(y0, ey, m), s = lerpCam(RS[2] * dz, es, m), cx = sx + 556 * s, cy = sy + 700 * s;
  sprout('sprout-dark', sx, sy, s);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 2100 * sg(t, 56.3, .85) ** 2, 0, 7); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  if (m < 1) { const o = IMG['logo-light'], kk = s / .79; ctx.drawImage(o, 560, 0, 890, 1077, sx - 566.7 * kk + 560 * kk, sy + 14.2 * kk, 890 * kk, 1077 * kk); } else ctx.drawImage(IMG['logo-light'], 560, 0, 890, 1077, X + 560 * k, Y, 890 * k, 1077 * k);
  wordmark('logo-light', X, Y, k, t, 56.95, 57.35);
  rise(t, 57.55, 99, 540, 1030, 84, 'Start with a conversation', C.cream);
  const l = out(sg(t, 58.5, 1.1)); L(540, 1120, 140, 1120, C.gold, 6, l); L(540, 1120, 940, 1120, C.gold, 6, l);
  rise(t, 60.45, 99, 540, 1246, 68, 'Ashok Bahirwani', C.cream); rise(t, 61.95, 99, 540, 1314, 40, 'Principal Redevelopment Advisor', C.lg, 'center', 'San');
  [[1480, 'ic-whatsapp', '+91 98922 12367', 62, 59.3], [1640, 'ic-email', 'ashok.bahirwani@gmail.com', 50, 59.92]].forEach(([y, ic, tx, fs, t0]) => {
    const p = back(sg(t, t0, .6)); G(() => { circ(190, y, 62, C.gold, 4); ctx.drawImage(IMG[ic], 150, y - 40, 80, 80); }, { s: p, ox: 190, oy: y }); rise(t, t0 + .06, 99, 290, y + 18, fs, tx, C.cream, 'left', 'San', .8);
  });
  ctx.restore();
}
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  if (t < 16.0) s12(t);
  if (t >= 14.9 && t < 21.0) {                                                  // the dark: opens from the knot, parts at the line
    const r = 1750 * sg(t, 14.98, .8) ** 2, o = io(sg(t, 19.95, .85)) * 1300; ctx.fillStyle = C.ink;
    if (t < 15.8) { ctx.beginPath(); ctx.arc(K[0], K[1], r, 0, 7); ctx.fill(); if (t > 15.02) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(K[0], K[1], 13 * soft(sg(t, 15.02, .3)), 0, 7); ctx.fill(); } }
    else { ctx.fillRect(0, 0, W, Math.max(0, LY - o)); ctx.fillRect(0, LY + o, W, H); }
    rise(t, 15.38, 19.2, 90, 300, 116, 'Negotiations.', C.cream, 'left'); rise(t, 16.8, 19.26, 90, 440, 116, 'Legalities.', C.cream, 'left'); rise(t, 17.98, 19.32, 90, 580, 116, 'Expectations.', C.cream, 'left');
  }
  if (t >= 19.95 && t < 29.3) s4(t);
  if (t >= 28.6 && t < 40.86) {
    if (t <= 29.3) goldLine(t); s5(t);
  } else if (t < 28.6) goldLine(t);
  if (t >= 40.2 && t < 47.7) { if (t >= 40.85) { ctx.fillStyle = C.beige; ctx.fillRect(0, 0, W, H); } terms(t); }
  if (t >= 47.7 && t < 57.3) s7(t);
  if (t >= 56.3) s8(t);
}

async function init(cv) {
  ctx = cv.getContext('2d', { willReadFrequently: true });
  await Promise.all(['sprout-dark', 'sprout-parts', 'logo-dark', 'logo-light', 'ic-society', 'ic-landowner', 'ic-family', 'ic-whatsapp', 'ic-email', ...TERMS.map(x => 'ic-' + x[0])].map(async n => { const i = new Image(); i.src = `brand/${n}.png`; await i.decode(); IMG[n] = await createImageBitmap(i); }));
  await Promise.all([document.fonts.load('80px Ser', 'A1’'), document.fonts.load('40px San', 'A1@')]);
}
