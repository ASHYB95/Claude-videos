# The profile's logo artwork has the wrong firm name. Resets it as STRATUM / ADVISORY from the logo's own letters; only the bold A is new
# (Arimo Bold, matched to the cap height, corners softened like the rest). Prints the letter columns that film.js animates.
import io, numpy as np, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
d = pathlib.Path(__file__).parent; f = TTFont(d.parent / 'fonts/arimo-latin-700-normal.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b)
C = {'S': (0, 185), 'T': (982, 1174), 'R': (1234, 1412), 'U': (1481, 1676), 'M': (1756, 2000)}; Y0, Y1 = 1237, 1486; CAP = (1240, 1482)
GAP = [46, 60, 32, 6, 60, 72]                                              # S-T T-R R-A A-T T-U U-M, by eye from the original spacing
LOW = [(245, 334), (370, 458), (487, 575), (610, 625), (664, 742), (774, 870), (909, 984), (1015, 1098)]; TRACK = 24
def make_a(col):
    q = 4; h = (CAP[1] - CAP[0]) * q; b.seek(0); ft = ImageFont.truetype(b, 1000); x0, y0, x1, y1 = ft.getbbox('A'); b.seek(0); ft = ImageFont.truetype(b, 1000 * h / (y1 - y0)); x0, y0, x1, y1 = map(round, ft.getbbox('A'))
    m = Image.new('L', (x1 - x0 + 40 * q, h + 40 * q), 0); ImageDraw.Draw(m).text((20 * q - x0, 20 * q - y0), 'A', 255, font=ft)
    m = m.filter(ImageFilter.GaussianBlur(4 * q)).point(lambda v: 255 if v > 127 else 0).resize((m.width // q, m.height // q), Image.LANCZOS); bb = m.getbbox(); im = Image.new('RGBA', m.size, col + (0,)); im.putalpha(m); return im.crop((bb[0], 0, bb[2], m.height))
for v, col in [('dark', (29, 33, 38)), ('light', (246, 245, 241))]:
    src = Image.open(d / f'profile-logo-{v}.png').convert('RGBA'); out = Image.new('RGBA', src.size, col + (0,)); out.paste(src.crop((0, 0, 2000, 1150)), (0, 0)); A = make_a(col); W = [A.width if c == 'A' else C[c][1] - C[c][0] for c in 'STRATUM']
    x = round(1000 - (sum(W) + sum(GAP)) / 2); LT = []
    for i, c in enumerate('STRATUM'):
        if c == 'A': out.alpha_composite(A, (x, CAP[0] - 20))
        else: out.alpha_composite(src.crop((C[c][0], Y0 - 2, C[c][1], Y1 + 2)), (x, Y0 - 2))
        LT.append([x, x + W[i]]); x += W[i] + (GAP[i] if i < 6 else 0)
    w = LOW[-1][1] - LOW[0][0] + TRACK * 7; x = round(1000 - w / 2); L2 = []
    for i, (a, z) in enumerate(LOW): out.alpha_composite(src.crop((a, 1574, z, 1687)), (x, 1574)); L2.append([x, x + z - a]); x += z - a + TRACK + (LOW[i + 1][0] - z if i < 7 else 0)
    out.save(d / f'logo-{v}.png')
print('LT =', LT, '\nLT2 =', L2)
