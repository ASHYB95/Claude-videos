// lettering.js: PRO / CON stamps, title, captions. fatTitle and the plate follow the Lemo-Opuscar rubber-hose demo (MIT).
import { P } from './parts.js';
export function fatTitle(g, text, cx, cy, size, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(cx, cy); if (o.rot) g.rotate(o.rot); if (o.sc) g.scale(o.sc, o.sc);
  g.font = `${size}px Shrikhand`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round';
  const ws = [...text].map(c => g.measureText(c).width), total = ws.reduce((a, b) => a + b, 0); let x = -total / 2;
  const L = [...text].map((c, i) => { const q = { c, x, y: size * .35 + (o.bounce ? o.bounce(i) : 0) }; x += ws[i]; return q; });
  g.fillStyle = g.strokeStyle = P.ink; g.lineWidth = size * .16; for (const q of L) { g.strokeText(q.c, q.x + size * .06, q.y + size * .07); g.strokeText(q.c, q.x, q.y); }
  g.fillStyle = o.face || P.white; for (const q of L) g.fillText(q.c, q.x, q.y); g.restore();
}
export function tag(g, text, cx, cy, size = 40) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${size}px Limelight`; const w = g.measureText(text).width + size * 1.5, h = size * 1.6;
  g.fillStyle = P.white; g.strokeStyle = P.ink; g.lineWidth = 6; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, 12); g.fill(); g.stroke(); g.fillStyle = P.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cx, cy + size * .06); g.restore();
}
export function wrap(g, text, max) { const out = []; let l = ''; for (const w of text.split(' ')) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; } out.push(l);
  if (out.length === 2) { const ws = text.split(' '); let best = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(g.measureText(a).width, g.measureText(b).width); if (m <= max && (!best || m < best.m)) best = { m, a, b }; } if (best) return [best.a, best.b]; } return out; }
export function caption(g, text, cy = 1505, size = 58) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${size}px "IM Fell English SC"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = wrap(g, text, 800), w = Math.max(...lines.map(l => g.measureText(l).width)) + 110, lh = size * 1.12, h = lh * lines.length + 62, x0 = 540 - w / 2, y0 = cy - h / 2;
  g.fillStyle = 'rgba(12,11,10,.94)'; g.beginPath(); g.roundRect(x0, y0, w, h, 14); g.fill();
  g.strokeStyle = P.paper; g.lineWidth = 3.4; g.beginPath(); g.roundRect(x0 + 10, y0 + 10, w - 20, h - 20, 10); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.roundRect(x0 + 17, y0 + 17, w - 34, h - 34, 7); g.stroke();
  g.fillStyle = P.white; lines.forEach((l, i) => g.fillText(l, 540, cy + (i - (lines.length - 1) / 2) * lh + size * .05)); g.restore();
}
