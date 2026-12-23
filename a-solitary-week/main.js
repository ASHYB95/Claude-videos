import * as T from './toon.js';
const Q = new URLSearchParams(location.search), MODE = Q.get('mode') || 'film';
const cv = document.getElementById('c');
const [CW, CH] = MODE === 'sheet' ? [1920, 1080] : [1080, 1920];
cv.width = CW; cv.height = CH; T.init(cv);
for (const f of ['40px Limelight', '40px "IM Fell English SC"', '40px Shrikhand']) await document.fonts.load(f);
let draw;
if (MODE === 'sheet') { const { sheet } = await import('./sheet.js'); draw = sheet; window.DUR = 2; }
else { const F = await import('./filmmain.js'); draw = await F.start(cv, Q); }
window.render = t => draw(t);
window.READY = true;
