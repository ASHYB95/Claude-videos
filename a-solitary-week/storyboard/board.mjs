// Lays the storyboard frames out as one sheet: node storyboard/board.mjs <frames-dir>
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..'), src = process.argv[2];
const { chromium } = createRequire(import.meta.url)('playwright');
const { SHOTS, LINES, STAMPS, DUR } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(root, 'story.js'), 'utf8')));
const b64 = f => fs.readFileSync(f).toString('base64');
const font = (n, f) => `@font-face{font-family:'${n}';src:url(data:font/ttf;base64,${b64(f)})}`;
const ff = fs.readdirSync(path.join(root, 'fonts')); const pick = re => path.join(root, 'fonts', ff.find(f => re.test(f)));
const cards = SHOTS.map(([t, id, at, framing, note], i) => {
  const end = SHOTS[i + 1]?.[0] ?? DUR, says = LINES.flatMap(([, t0, ps]) => ps.map(([o, x]) => [t0 + o, x])).filter(l => l[0] >= t - .2 && l[0] < end - .2).map(l => l[1]);
  const s = STAMPS[id];
  return `<div class=c><img src="data:image/jpeg;base64,${b64([`f_${at}.jpg`, `f_${at.toFixed(1)}.jpg`].map(n => path.join(src, n)).find(fs.existsSync))}"><div class=t><b>${i + 1}</b><span>${(+(end - t).toFixed(1))} sec</span><span>${framing}</span></div><p>${note}</p><q>${says.length ? (s && !(i && STAMPS[SHOTS[i - 1][1]]?.join() === s.join()) ? `${s[0][0] + s[0].slice(1).toLowerCase()}: ` : '') + says.join(' ') : '(no words)'}</q></div>`;
}).join('');
const html = `<meta charset=utf8><style>${font('Shr', pick(/^Shrik.*ttf/))}${font('Lime', pick(/^Lime.*ttf/))}
body{margin:0;background:#D8D4C9;color:#15130F;width:2000px;font-family:Georgia,'DejaVu Serif',serif}header{padding:56px 60px 30px;display:flex;align-items:baseline;gap:36px}h1{font:400 92px Shr;margin:0}header span{font:34px Lime}
.g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:40px 30px;padding:10px 60px 60px}img{width:100%;display:block;border:4px solid #15130F;box-sizing:border-box}
.t{display:flex;gap:11px;align-items:baseline;font:20px Lime;margin-top:12px}.t b{font:46px Shr;font-weight:400;min-width:34px}.t span{white-space:nowrap}.t span+span{border-left:2px solid #15130F;padding-left:11px}p{margin:8px 0;font-size:24px;line-height:1.3}q{display:block;font-size:25px;line-height:1.3;font-style:italic;quotes:none}</style>
<header><h1>A Solitary Week</h1><span>Storyboard, ${SHOTS.length} shots, ${DUR} seconds</span></header><div class=g>${cards}</div>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2000, height: 1000 } }); await p.setContent(html); await p.evaluate(async () => { await Promise.all(['Shr', 'Lime'].map(f => document.fonts.load(`40px ${f}`))); await document.fonts.ready; }); await p.waitForTimeout(300);
await p.screenshot({ path: path.join(here, 'storyboard.jpg'), type: 'jpeg', quality: 88, fullPage: true }); await b.close();
