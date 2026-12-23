// rooms.js: cached watercolour rooms (mid greys, so the white and ink characters read)
import * as T from './toon.js';
import { wash, withCanvas, makeBG } from './bg.js';
const { ell, arc, rr, rect, spline, quad } = T;
const X0 = -130, X1 = 1210, Y0 = -210, Y1 = 2130;
const room = fn => { const bg = makeBG(X0, Y0, X1, Y1, 1.2); withCanvas(bg, fn); return bg; };
const line = (g, raw, pts, w = 3, c = 'rgba(30,28,24,.45)') => { raw(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
function wallpaper(g, raw, y1, col = '#8C8981') {
  wash(rect(X0 - 10, Y0 - 10, 1420, y1 - Y0 + 10), col, { line: false, seed: 1, edge: .1 }); raw();
  for (let x = -40; x < 1140; x += 72) { g.fillStyle = 'rgba(255,253,245,.07)'; g.fillRect(x, Y0, 26, y1 - Y0); }
  for (let x = -5; x < 1140; x += 144) for (let y = 0; y < y1 - 40; y += 110) { g.fillStyle = 'rgba(30,28,24,.17)'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); g.fill(); }
}
function floor(g, raw, y, col = '#6B6963') {
  wash(rect(X0 - 10, y, 1420, 2200 - y), col, { line: false, seed: 5, edge: .1 });
  for (let i = 0; i < 9; i++) line(g, raw, [[540 + (i - 4) * 150, y + 6], [540 + (i - 4) * 330, 1990]], 2.5);
  wash(rect(X0 - 10, y - 46, 1420, 48), '#A9A69E', { seed: 6, edge: .1 });
}
function picture(x, y, w, h, seed) { wash(rr(x, y, w, h, 6), '#4E4C47', { seed }); wash(rr(x + 18, y + 18, w - 36, h - 36, 3), '#B3B0A8', { seed: seed + 1 }); wash(spline([[x + 24, y + h - 26], [x + w * .35, y + h * .5], [x + w * .55, y + h * .68], [x + w * .74, y + h * .42], [x + w - 24, y + h - 26]], true, 5), '#807D75', { seed: seed + 2, edge: 0 }); }
export const living = door => room((g, raw) => {
  wallpaper(g, raw, 1290); floor(g, raw, 1290); picture(500, 420, 150, 190, 11);
  if (door === 'open') {
    wash(rect(690, 520, 330, 770), '#A9A69E', { seed: 12 }); wash(rect(726, 562, 258, 728), '#4A4844', { seed: 13, edge: .3 }); wash([[726, 1290], [984, 1290], [900, 1190], [800, 1190]], '#5E5C57', { seed: 14, line: false });
    wash([[984, 562], [1100, 500], [1100, 1370], [984, 1290]], '#B3B0A8', { seed: 15 }); wash([[1008, 620], [1076, 588], [1076, 900], [1008, 890]], '#9A978F', { seed: 16 });
  }
  wash(ell(520, 1560, 620, 150, 60), '#8E8B83', { seed: 17, edge: .1 }); wash(ell(520, 1560, 540, 118, 60), '#A29F97', { seed: 18, edge: .08, lw: 2 });
});
export const glow = () => room((g, raw) => { // profile close-up: soft light from the window
  wash(rect(X0 - 10, Y0 - 10, 1420, 2360), '#7D7A72', { line: false, seed: 1, edge: 0 }); raw();
  g.filter = 'blur(26px)'; g.fillStyle = 'rgba(255,253,245,.30)'; g.beginPath(); g.moveTo(-80, 80); g.lineTo(560, 340); g.lineTo(900, 1700); g.lineTo(-80, 1500); g.fill();
  g.fillStyle = 'rgba(20,18,16,.24)'; g.fillRect(820, -60, 400, 2080); g.filter = 'none';
  wash(rect(-140, 250, 220, 1200), '#B9B6AE', { seed: 4 }); wash(rect(70, 210, 44, 1290), '#8E8B83', { seed: 5 });
});
export const above = () => room((g, raw) => { // bed seen from the ceiling
  wash(rect(X0 - 10, Y0 - 10, 1420, 2360), '#6B6963', { line: false, seed: 1, edge: 0 });
  for (let x = -40; x < 1140; x += 118) line(g, raw, [[x, -60], [x, 1980]], 3); for (let i = 0; i < 16; i++) line(g, raw, [[-40 + (i % 10) * 118, 90 + i * 121], [78 + (i % 10) * 118, 90 + i * 121]], 3);
  wash(rr(20, 1360, 1040, 420, 60), '#8E8B83', { seed: 8 }); wash(rr(56, 1396, 968, 348, 44), '#A29F97', { seed: 9, lw: 2 });
});
export const nook = night => room((g, raw) => { // bedside corner with window
  wallpaper(g, raw, 1500, night ? '#4A4844' : '#8C8981');
  wash(rr(300, 470, 480, 560, 10), '#B9B6AE', { seed: 21 }); wash(rect(336, 506, 408, 488), night ? '#1E1D1B' : '#D8D5CC', { seed: 22 });
  wash(rect(-140, 1330, 1420, 860), night ? '#2E2D2A' : '#4E4C47', { seed: 23 }); wash(rect(-140, 1330, 1420, 60), night ? '#44423E' : '#807D75', { seed: 24 }); wash(rr(330, 1500, 420, 250, 12), '#5E5C57', { seed: 25 }); wash(ell(540, 1625, 26, 26), '#A29F97', { seed: 26 });
});
export const kitchen = dim => room((g, raw) => {
  wallpaper(g, raw, 900, dim ? '#77746C' : '#94918A'); wash(rect(-140, 860, 1420, 470), dim ? '#8A877F' : '#A9A69E', { line: false, seed: 31, edge: .06 }); raw(); g.strokeStyle = 'rgba(40,38,34,.35)'; g.lineWidth = 2.5;
  for (let y = 860; y < 1330; y += 78) { g.beginPath(); g.moveTo(-60, y); g.lineTo(1140, y); g.stroke(); } for (let x = -60; x < 1140; x += 78) { g.beginPath(); g.moveTo(x, 860); g.lineTo(x, 1330); g.stroke(); }
  wash(rect(-140, 1330, 1420, 860), '#8E8B83', { line: false, seed: 32 });
  raw(); for (let r = 0; r < 6; r++) for (let c = -9; c < 10; c++) if ((r + c) & 1) { const y0 = 1330 + r * r * 9 + r * 62, y1 = 1330 + (r + 1) ** 2 * 9 + (r + 1) * 62, f = y => 1 + (y - 1330) / 520; g.fillStyle = '#45433F'; g.beginPath(); g.moveTo(540 + c * 110 * f(y0), y0); g.lineTo(540 + (c + 1) * 110 * f(y0), y0); g.lineTo(540 + (c + 1) * 110 * f(y1), y1); g.lineTo(540 + c * 110 * f(y1), y1); g.fill(); }
  wash(rect(-140, 1312, 1420, 24), '#4E4C47', { seed: 33 });
  wash(rect(30, 640, 330, 20), '#4E4C47', { seed: 34 }); for (const [x, h] of [[60, 86], [150, 116], [252, 74]]) { wash(rr(x, 640 - h, 74, h, 12), '#B9B6AE', { seed: x }); wash(rr(x - 4, 628 - h, 82, 18, 6), '#4E4C47', { seed: x + 1 }); }
});
export const bath = () => room((g, raw) => {
  wash(rect(X0 - 10, Y0 - 10, 1420, 1600), '#8E8B83', { line: false, seed: 1, edge: .08 }); raw(); g.strokeStyle = 'rgba(35,33,29,.35)'; g.lineWidth = 3;
  for (let y = -40; y < 1340; y += 92) { g.beginPath(); g.moveTo(-60, y); g.lineTo(1140, y); g.stroke(); const o = ((y + 40) / 92 & 1) * 46; for (let x = -60 + o; x < 1140; x += 92) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 92); g.stroke(); } }
  floor(g, raw, 1360, '#5E5C57');
});
export const tub = () => room((g, raw) => {
  wash(rect(X0 - 10, Y0 - 10, 1420, 2360), '#B3B0A8', { line: false, seed: 1, edge: 0 }); raw(); g.filter = 'blur(40px)'; g.strokeStyle = 'rgba(30,28,24,.42)'; g.lineWidth = 150; g.beginPath(); g.roundRect(-60, -40, 1200, 2000, 420); g.stroke();
  g.fillStyle = 'rgba(30,28,24,.28)'; g.beginPath(); g.ellipse(540, 980, 400, 360, 0, 0, 7); g.fill(); g.filter = 'none';
});
export const bedroom = night => room((g, raw) => {
  wallpaper(g, raw, 1400, night ? '#3B3A37' : '#85827A'); wash(rect(X0 - 10, 1400, 1420, 860), night ? '#262522' : '#5E5C57', { seed: 5 });
  wash(rr(600, 420, 330, 330, 8), night ? '#6B6963' : '#B9B6AE', { seed: 41 }); wash(rect(630, 450, 270, 270), '#1E1D1B', { seed: 42 });
  raw(); g.fillStyle = '#EDEAE1'; g.beginPath(); g.arc(800, 545, 48, 0, 7); g.fill(); g.fillStyle = '#1E1D1B'; g.beginPath(); g.arc(822, 531, 42, 0, 7); g.fill(); for (const [x, y] of [[670, 500], [700, 640], [860, 660], [745, 590]]) { g.fillStyle = '#EDEAE1'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  wash(rect(762, 450, 12, 270), night ? '#6B6963' : '#B9B6AE', { seed: 43 });
});
export const porch = () => room((g, raw) => {
  wash(rect(X0 - 10, Y0 - 10, 1420, 2360), '#4A4844', { line: false, seed: 1, edge: 0 }); for (let y = -40; y < 1420; y += 74) line(g, raw, [[-60, y], [1140, y]], 4, 'rgba(15,14,12,.5)');
  wash(rect(-140, 1420, 1420, 760), '#2E2D2A', { seed: 51 });
  wash(rect(90, 420, 440, 930), '#A9A69E', { seed: 52 }); wash(rect(126, 456, 368, 894), '#5E5C57', { seed: 53 });
  wash(rect(610, 560, 420, 500), '#B9B6AE', { seed: 54 }); wash(rect(642, 592, 356, 436), '#EDEAE1', { seed: 55, edge: .1 }); wash(rect(590, 1056, 460, 34), '#807D75', { seed: 56 });
  wash(rect(30, 1350, 560, 80), '#807D75', { seed: 57 }); wash(rect(-10, 1430, 640, 96), '#6B6963', { seed: 58 }); wash(rect(-50, 1526, 720, 110), '#5A5852', { seed: 59 });
  raw(); g.filter = 'blur(30px)'; g.fillStyle = 'rgba(255,252,240,.16)'; g.beginPath(); g.moveTo(640, 1060); g.lineTo(1000, 1060); g.lineTo(1140, 1700); g.lineTo(700, 1700); g.fill(); g.filter = 'none';
});
