import * as T from './toon.js';
import { makeFilm, post } from './film.js';
import * as SH from './shots.js';
import * as ST from './story.js';
import { fatTitle, tag, caption } from './lettering.js';
import { seg, back, clamp } from '/core/lib.js';
export async function start(cv, Q) {
  const dur = await (await fetch('voices/dur.json')).json(), F = makeFilm(cv); T.init(F.scene); T.S.lw = 7; SH.init(F.sg);
  // captions: his exact words, cut into short plates; each ends with the next one, with its line, or with its shot run
  const caps = ST.LINES.flatMap(([id, t0, parts]) => parts.map(([o, text], i) => ({ id, text, t0: t0 + o - .03, t1: parts[i + 1] ? t0 + parts[i + 1][0] - .03 : Math.min(ST.DUR < 60 ? ST.CUT - .02 : 99, t0 + dur[id] + .12, (ST.SHOTS.find(q => q[0] > t0 + dur[id] - .3) ?? [99])[0] - .01) })));
  const say = (text, x, y, size, a, rot) => { const g = F.sg; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.font = `${size}px "IM Fell English SC"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = '#15130F'; g.strokeText(text, 0, 0); g.fillStyle = '#FFFDF5'; g.fillText(text, 0, 0); g.restore(); };
  SH.setWord(say);
  SH.setEnd((on, t) => { const g = F.sg, line = (txt, y, size) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(540, y); g.scale(on, on); g.font = `${size}px Limelight`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFDF5'; g.fillText(txt, 0, 0); g.restore(); };
    line('Watch the full thing', 400, 78); line('on', 500, 60); fatTitle(g, 'YouTube', 540, 650, 168, { rot: -.03, sc: on, bounce: k => -Math.max(0, Math.sin((t * 2 - k * .12) * Math.PI)) * 12 }); });
  window.DUR = ST.DUR; window.CAPS = caps; const board = Q.get('board') === '1', clean = Q.get('clean') === '1';
  return t => {
    const i = ST.shotAt(t), id = ST.SHOTS[i][1], t0 = ST.SHOTS[i][0], g = F.sg; T.init(F.scene); T.BASE.splice(0, 6, 1, 0, 0, 1, 0, 0); T.frame(t);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); SH.FN[id](t);
    const s = ST.STAMPS[id]; if (s) { const pv = i && ST.STAMPS[ST.SHOTS[i - 1][1]], held = pv && pv.join() === s.join(), p = held ? 1 : clamp(back(seg(t, t0 + .1, t0 + .32), 2.6), 0, 1.4); if (p > .02) { fatTitle(g, s[0], 540, 262, 190, { rot: s[0] === 'PRO' ? -.05 : .05, sc: p }); tag(g, s[1], 540, 410, 42); } }
    if (id === 'title' && t > t0 + .3) { const b = k => -Math.max(0, Math.sin((t * 2 - k * .12) * Math.PI)) * 14; fatTitle(g, 'A Solitary', 540, 230, 168, { bounce: b, rot: -.03 }); fatTitle(g, 'Week', 540, 400, 190, { bounce: k => b(k + 6), rot: -.03 }); }
    if (!clean) for (const c of caps) if (t >= c.t0 && t < c.t1) caption(g, c.text);
    post(F, t, { jump: Math.abs(t - t0) < .02 && t0 > 0 ? 4 : 0 });
  };
}
