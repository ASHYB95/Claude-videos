# Finishing for "First light, last light": titles, end card, glow/grain, natural SFX, mix, final MP4.
# Needs edit.py and score.py to have run. WORK=/path/to/work python3 build/finish.py
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import qrcode

WORK = os.environ.get('WORK', '/tmp/panchshil-work')
HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HERE)
FONTS, BRAND = f'{PROJ}/fonts', f'{PROJ}/brand'
GFX = f'{WORK}/gfx'; os.makedirs(GFX, exist_ok=True)
TL = json.load(open(f'{WORK}/timeline.json'))
FPS, PIC_END, CUTS = TL['fps'], TL['pic_end'], TL['cuts']
END_DUR = TL['end_frames'] / FPS; TOTAL = PIC_END + END_DUR
OMNIA_IN = CUTS[9]
W, H = 1080, 1920

SERIF = f'{FONTS}/CormorantGaramond-Medium.ttf'; ITAL = f'{FONTS}/CormorantGaramond-Italic.ttf'
SANS = f'{FONTS}/Jost.ttf'
RERA = 'PR1170002501331'                                  # from the client's Omnia film end card
RERA_QR = 'https://maharerait.maharashtra.gov.in/project/view/59773'   # decoded from that card's QR


def font(path, size): return ImageFont.truetype(path, size)


def tracked(draw, xy, text, f, fill, track=0, anchor_center=True):
    widths = [draw.textlength(c, font=f) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x, y = xy; x = x - total / 2 if anchor_center else x
    for c, w in zip(text, widths):
        draw.text((x, y), c, font=f, fill=fill); x += w + track


def title_card(lines, path, y0):
    """lines: [(text, fontpath, size, tracking, gap_after)] → transparent 1080×1920 PNG with soft shadow."""
    txt = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(txt); y = y0
    for text, fp, size, track, gap in lines:
        tracked(d, (W / 2, y), text, font(fp, size), (255, 255, 255, 255), track); y += size + gap
    a = txt.split()[3]
    # soft dark bloom behind the lines so they read over bright curtains and floors
    bb = a.getbbox(); halo = Image.new('L', (W, H), 0)
    ImageDraw.Draw(halo).ellipse((bb[0] - 140, bb[1] - 70, bb[2] + 140, bb[3] + 70), fill=105)
    halo = halo.filter(ImageFilter.GaussianBlur(60))
    back = Image.new('RGBA', (W, H), (12, 8, 2, 0)); back.putalpha(halo)
    sh = Image.new('RGBA', (W, H), (20, 12, 0, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(10)).point(lambda v: min(255, int(v * 0.9))))
    Image.alpha_composite(Image.alpha_composite(back, sh), txt).save(path)


title_card([('YOO VILLAS', SERIF, 74, 10, 0)], f'{GFX}/t_yoo.png', 1500)
title_card([('OMNIA RESIDENCES', SERIF, 66, 8, 14),
            ('Almeida Park, Bandra West, Mumbai', ITAL, 40, 1, 0)], f'{GFX}/t_omnia.png', 1470)

# "Artist's impression" tag for the Omnia CGI shots
img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
f = font(SANS, 27); t = "Artist's impression"; tw = d.textlength(t, font=f)
d.text((W - 48 - tw + 1, H - 84 + 1), t, font=f, fill=(0, 0, 0, 110))
d.text((W - 48 - tw, H - 84), t, font=f, fill=(255, 255, 255, 190))
img.save(f'{GFX}/t_artist.png')

# end card: logo (from Panchshil's own reel end card) + line + Omnia RERA block
end = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(end)
logo = Image.open(f'{BRAND}/panchshil-logo-onblack.png').convert('RGB').resize((400, 400), Image.LANCZOS)
end.paste(logo, ((W - 400) // 2, 610))
end.save(f'{GFX}/end_logo.png')
tag = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(tag)
tracked(d, (W / 2, 1080), 'Design makes the difference.', font(ITAL, 56), (255, 255, 255, 255), 1)
# legal block
qr = qrcode.QRCode(border=2, box_size=6, error_correction=qrcode.constants.ERROR_CORRECT_M)
qr.add_data(RERA_QR); qr.make(fit=True)
q = qr.make_image(fill_color='black', back_color='white').convert('RGBA').resize((216, 216), Image.NEAREST)
bx, by = 84, 1600
tag.paste(q, (bx, by))
fs, fl = font(SANS, 31), font(SANS, 25)
grey, dim = (214, 210, 202, 255), (150, 146, 140, 255)
d.text((bx + 244, by + 14), 'Omnia Residences', font=fs, fill=grey)
d.text((bx + 244, by + 60), f'MahaRERA Reg. No. {RERA}', font=fs, fill=grey)
d.text((bx + 244, by + 108), 'maharera.maharashtra.gov.in', font=fl, fill=dim)
d.text((bx + 244, by + 146), 'Images are indicative, for illustration only.', font=fl, fill=dim)
tag.save(f'{GFX}/end_tag.png')

# ---------------------------------------------------------------------------------------------------
# audio: score + the real location sounds from the clips, placed on the slowed picture
SR = 48000; N = int(TOTAL * SR) + SR // 2
def load(p, a=None, b=None):
    cmd = ['ffmpeg', '-v', 'error']
    if a is not None: cmd += ['-ss', f'{a}', '-t', f'{b - a}']
    cmd += ['-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def place(buf, x, t, g=1.0):
    i = int(round(t * SR)); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g

mus = load(f'{WORK}/audio/music.wav')[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
sfx = np.zeros((N, 2))
# (clip, onset in clip seconds, snippet length, output time, gain dB)
SH = {5: (CUTS[4], 1.50), 6: (CUTS[5], 1.55), 8: (CUTS[7], 2.00)}   # shot: (start on timeline, in-point)
def out_t(shot, src_t): s0, i0 = SH[shot]; return s0 + (src_t - i0) * 2   # 50 fps clips at 0.5×
EVENTS = [('05_pingpong.mp4', 1.71, 0.16, out_t(5, 1.71), -3), ('05_pingpong.mp4', 1.93, 0.16, out_t(5, 1.93), -6),
          ('06_snooker.mp4', 1.91, 0.22, out_t(6, 1.91), -4), ('06_snooker.mp4', 2.08, 0.22, out_t(6, 2.08), -8),
          ('08_toast.mp4', 2.33, 0.70, out_t(8, 2.33), -1)]
for clip, on, ln, t, g in EVENTS:
    x = load(f'{WORK}/src/{clip}', on - 0.015, on + ln)
    x = x - x.mean(0)
    n = len(x); e = np.ones(n); r = int(min(0.12, ln * 0.6) * SR); e[-r:] = np.linspace(1, 0, r) ** 2
    x = x * e[:, None]; x *= db(-12) / max(np.abs(x).max(), 1e-6)
    place(sfx, x, t - 0.015, db(g))
mix = mus * db(-1) + sfx * db(-4)
fo = int(0.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
mix = mix[:int(TOTAL * SR)]
tmp = f'{WORK}/audio/_pre.f32'; mix.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp,
                '-af', 'highpass=f=35,equalizer=f=6000:t=h:w=4000:g=2,loudnorm=I=-14:TP=-1.0:LRA=9',
                '-ar', '48000', f'{WORK}/audio/mix.wav'], check=True)
os.remove(tmp)
print('sfx at', [round(e[3], 2) for e in EVENTS])

# ---------------------------------------------------------------------------------------------------
# picture: concat shots → glow + grain + soft vignette → titles → end card
def ovl(idx, t_in, t_out, fin=0.5, fout=0.4):
    dur = t_out - t_in
    return (f"[{idx}:v]format=rgba,fade=in:st=0:d={fin}:alpha=1"
            + (f",fade=out:st={dur - fout:.3f}:d={fout}:alpha=1" if fout else '')
            + f",setpts=PTS+{t_in}/TB[o{idx}]")
fc = [
    "[0:v]format=gbrp,split[a][b];[b]gblur=sigma=28[bb];[a][bb]blend=all_mode=screen:all_opacity=0.16,"
    "vignette=angle=PI/8,noise=alls=2:allf=t,format=yuv420p,setsar=1[pic]",
    "[1:v]format=yuv420p,fade=in:st=0:d=0.5,setsar=1[endl]",
    "[pic][endl]concat=n=2:v=1:a=0[base]",
    ovl(2, 0.35, 2.75), ovl(3, OMNIA_IN + 0.25, CUTS[11] - 0.05), ovl(4, OMNIA_IN, PIC_END, 0.0, 0.0),
    ovl(5, PIC_END + 0.45, TOTAL, 0.6, 0.0),
    f"[base][o2]overlay=enable='between(t,0.35,2.75)'[v2]",
    f"[v2][o3]overlay=enable='between(t,{OMNIA_IN + 0.25},{CUTS[11] - 0.05})'[v3]",
    f"[v3][o4]overlay=enable='between(t,{OMNIA_IN},{PIC_END - 0.001})'[v4]",
    f"[v4][o5]overlay=enable='gte(t,{PIC_END + 0.45})',format=yuv420p[v]",
]
def still(p, dur): return ['-loop', '1', '-framerate', str(FPS), '-t', f'{dur:.3f}', '-i', p]
os.makedirs(f'{PROJ}', exist_ok=True)
out = f'{PROJ}/first-light.mp4'
cmd = (['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{WORK}/concat.txt']
       + still(f'{GFX}/end_logo.png', END_DUR)
       + still(f'{GFX}/t_yoo.png', 2.4) + still(f'{GFX}/t_omnia.png', CUTS[11] - 0.05 - OMNIA_IN - 0.25)
       + still(f'{GFX}/t_artist.png', PIC_END - OMNIA_IN) + still(f'{GFX}/end_tag.png', TOTAL - PIC_END - 0.45)
       + ['-i', f'{WORK}/audio/mix.wav',
          '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '6:a',
          '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '10M', '-bufsize', '20M', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
          '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
          '-t', f'{TOTAL:.3f}', out])
subprocess.run(cmd, check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '9.9', '-i', out, '-frames:v', '1', '-q:v', '3', f'{PROJ}/poster.jpg'], check=True)
print('wrote', out, round(TOTAL, 2), 's')
