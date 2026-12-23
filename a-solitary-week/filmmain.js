import * as T from './toon.js';
import { makeFilm, post } from './film.js';
import * as SH from './shots.js';
import * as ST from './story.js';
import { fatTitle, tag, caption } from './lettering.js';
import { seg, back, clamp } from '/core/lib.js';
export async function start(cv, Q) {
  const dur = await (await fetch('voices/dur.json')).json(), F = makeFilm(cv); T.init(F.scene); T.S.lw = 7; SH.init(F.sg);
  const caps = ST.LINES.map(([id, t0, text], i) => { const next = Math.min(ST.LINES[i + 1]?.[1] ?? 57.0, (ST.SHOTS[ST.shotAt(t0) + 1]?.[0] ?? 57.0) + .07); /* captions end with their shot */ return { id, t0: t0 - .05, t1: Math.min(next - .08, Math.max(t0 + 1.8, t0 + (dur[id] || 1) + .6)), text }; });
  window.DUR = ST.DUR; window.CAPS = caps; const board = Q.get('board') === '1', clean = Q.get('clean') === '1';
  return t => {
    const i = ST.shotAt(t), id = ST.SHOTS[i][1], t0 = ST.SHOTS[i][0], g = F.sg; T.init(F.scene); T.BASE.splice(0, 6, 1, 0, 0, 1, 0, 0); T.frame(t);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); SH.FN[id](t);
    const s = ST.STAMPS[id]; if (s) { const p = clamp(back(seg(t, t0 + .1, t0 + .32), 2.6), 0, 1.4); if (p > .02) { fatTitle(g, s[0], 540, 262, 190, { rot: s[0] === 'PRO' ? -.05 : .05, sc: p }); tag(g, s[1], 540, 410, 42); } }
    if (id === 'title' && t > 8.8) { const b = k => -Math.max(0, Math.sin((t * 2 - k * .12) * Math.PI)) * 14; fatTitle(g, 'A Solitary', 540, 230, 168, { bounce: b, rot: -.03 }); fatTitle(g, 'Week', 540, 400, 190, { bounce: k => b(k + 6), rot: -.03 }); }
    if (!clean) for (const c of caps) if (t >= c.t0 && t < c.t1) caption(g, c.text);
    post(F, t, { jump: Math.abs(t - t0) < .02 && t0 > 0 ? 4 : 0 });
  };
}
