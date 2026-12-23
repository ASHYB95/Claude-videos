// sheet.js: model sheet of the cast
import * as T from './toon.js';
import { P } from './parts.js';
import * as C from './cast.js';
export function sheet(t) {
  const g = T.g; T.frame(t); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8C8981'; g.fillRect(0, 0, 1920, 1080);
  C.man({ x: 230, y: 640, k: .95, armL: { x: -120, y: -300, bend: 30, hand: 'open' }, armR: { x: 96, y: -190, bend: -50, hand: 'fist' }, head: { turn: .5, brow: 'up', eyes: { lx: .3, lid: .25 }, mouth: { type: 'smile' } } });
  C.man({ x: 560, y: 640, k: .95, wear: 'pj', armL: { x: -110, y: -440, bend: 40, hand: 'wave' }, armR: { x: 110, y: -440, bend: -40, hand: 'wave' }, head: { turn: 0, brow: 'sad', hair: 'end', eyes: { type: 'wide' }, mouth: { type: 'wavy', w: 56 }, sweat: [[-96, -30, 9], [98, -50, 9]] } });
  C.wife({ x: 860, y: 640, k: .95, armL: { x: -100, y: -250, bend: 30, hand: 'fist' }, footR: { x: 40, y: -20, ang: -.35 } });
  C.suitcase({ x: 742, y: 640, k: .85, face: { eyes: { lx: -.6 } } });
  C.wife({ x: 1120, y: 640, k: .95, folded: true, head: { turn: 0, brow: 'flat', eyes: { lx: 0, lid: .45 } } });
  C.lamp({ x: 1370, y: 640, h: 330, k: .95, face: { eyes: { lx: -.7 }, brow: 'up', mouth: { type: 'o', w: .8 } } });
  C.armchair({ x: 1660, y: 640, k: .95, face: { eyes: { lid: .4, lx: -.6 }, brow: 'flat', cheeks: true, mouth: { type: 'smile', w: 1.1 } } }); C.chairArms({ x: 1660, y: 640, k: .95 });
  C.clock({ x: 200, y: 1010, k: 1.1, ring: .2, face: { brow: 'up' } });
  C.suitcase({ x: 470, y: 1010, k: 1, handle: false, arm: { side: 1, x: 120, y: -230, bend: -20 }, face: { eyes: { type: 'happy' }, mouth: { type: 'grin', w: 1 } } });
  C.lamp({ x: 760, y: 1010, h: 120, k: 1.05, lit: true, face: { eyes: { lx: .7, ly: .6 }, mouth: { type: 'smile', w: .7 } } });
  C.pencil({ x: 900, y: 900, ang: .1, k: 1.7, face: { eyes: { type: 'wide', lx: -.3 }, brow: 'sad' } });
  T.push(); T.translate(1390, 900); T.scale(1.5); C.hisHead({ turn: .6, brow: 'sad', eyes: { lx: -.5, ly: .3 }, mouth: { type: 'frown', w: 40 } }); T.pop();
  T.push(); T.translate(1680, 900); T.scale(1.5); C.herHead({ turn: -.4, brow: 'angry' }); T.pop();
}
