# "First light, last light" — Panchshil × YOO Villas & Omnia Residences. 9:16, 1080×1920, 25 fps, ~20.5 s.
# Picture build with ffmpeg. Source clips are NOT in git: fetch.sh pulls only the segments below from
# the client's Drive into $WORK/src. Run: WORK=/path/to/work python3 build/edit.py [stills]
#
# 25 fps output: the 50 fps camera clips play every frame at exactly 0.5× (smooth slow motion, no frame
# blending), the 25 fps 4K clips play real time, the 24 fps Omnia renders play at 25/24.
import json, os, subprocess, sys

WORK = os.environ.get('WORK', '/tmp/panchshil-work')
HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(HERE)
SRC, OUT = f'{WORK}/src', f'{WORK}/shots'
FPS = 25
os.makedirs(OUT, exist_ok=True)

# grade presets ---------------------------------------------------------------------------------------
# Warm, soft, golden like the reference reel: lifted blacks, rolled-off highlights, amber mids/highs.
DAY = ("eq=contrast=1.06:saturation=1.12:gamma=1.03:brightness=0.01,"
       "colorbalance=rs=0.035:bs=-0.05:rm=0.09:gm=0.015:bm=-0.09:rh=0.09:gh=0.03:bh=-0.09,"
       "curves=master='0/0.035 0.25/0.24 0.6/0.63 1/0.96'")
DAYCOOL = ("eq=contrast=1.08:saturation=1.10:gamma=1.10:brightness=0.025,"         # flat grey Sony interiors need more
           "colorbalance=rs=0.045:bs=-0.06:rm=0.11:gm=0.02:bm=-0.11:rh=0.10:gh=0.035:bh=-0.10,"
           "curves=master='0/0.035 0.25/0.23 0.6/0.63 1/0.96'")
EVENING = ("eq=contrast=1.05:saturation=1.05:gamma=1.04,"
           "colorbalance=rs=0.02:bs=-0.03:rm=0.04:gm=0.01:bm=-0.05:rh=0.05:gh=0.02:bh=-0.04,"
           "curves=master='0/0.03 0.5/0.5 1/0.96'")
RENDER = ("eq=contrast=1.03:saturation=1.03,"                      # Omnia CGI is already warm
          "colorbalance=rm=0.02:bm=-0.03:rh=0.03:bh=-0.03,"
          "curves=master='0/0.03 1/0.97'")

# shot list -------------------------------------------------------------------------------------------
# file, rotation, source in-point (s), frames out, source fps, grade, zoom start→end, omnia crop x
SHOTS = [
    # YOO Villas — morning to evening
    ('01_curtain.mp4',     'transpose=2', 0.10, 38, 50, DAY,     1.00, 1.04, None),
    ('02_lawnyoga.mp4',    'transpose=2', 2.00, 32, 25, DAY,     1.06, 1.00, None),
    ('03_galleryyoga.mp4', 'transpose=2', 1.20, 30, 25, DAYCOOL, 1.00, 1.04, None),
    ('04_pool.mov',        'transpose=1', 6.00, 32, 50, DAY,     1.00, 1.03, None),
    ('05_pingpong.mp4',    'transpose=2', 1.50, 28, 50, DAYCOOL, 1.02, 1.05, None),
    ('06_snooker.mp4',     'transpose=2', 1.55, 28, 50, DAYCOOL, 1.04, 1.00, None),
    ('07_piano.mp4',       'transpose=2', 1.00, 32, 50, EVENING, 1.00, 1.04, None),
    ('08_toast.mp4',       'transpose=2', 2.00, 28, 50, EVENING, 1.03, 1.06, None),
    ('09_lounge.mp4',      'transpose=2', 1.00, 30, 50, EVENING, 1.00, 1.03, None),
    # Omnia Residences — from the client's finished film OMNIA_V9 (1920×1080), cropped to 9:16
    ('omnia_v9.mov',       None,          9.00, 35, 24, RENDER,  1.00, 1.03, 600),
    ('omnia_v9.mov',       None,         20.50, 30, 24, RENDER,  1.00, 1.03, 1000),
    ('omnia_v9.mov',       None,         18.20, 30, 24, RENDER,  1.03, 1.00, 1150),
    ('omnia_v9.mov',       None,         25.00, 32, 24, RENDER,  1.00, 1.03, 420),
    ('omnia_v9.mov',       None,         27.60, 38, 24, RENDER,  1.00, 1.04, 240),
]
END_FRAMES = 70   # end card


def shot_filter(rot, frames, fps, grade, z0, z1, cropx):
    f = []
    if cropx is not None:                       # landscape render → 9:16 window, then upscale
        f += [f'crop=608:1080:{cropx}:0', 'scale=2160:3840:flags=lanczos', 'unsharp=7:7:0.5']
    else:
        f += [rot, 'scale=2160:3840:flags=lanczos']
    f += [f'setpts=(PTS-STARTPTS)*{fps}/{FPS}', f'fps={FPS}']
    n = frames - 1
    z = f'{z0}+({z1}-{z0})*on/{n}'
    f += [f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps={FPS}"]
    f += [grade, 'format=yuv420p']
    return ','.join(f)


def render_shot(i, s, still=False):
    fn, rot, t0, frames, fps, grade, z0, z1, cropx = s
    need = frames / fps + 0.2          # every source frame becomes one output frame
    vf = shot_filter(rot, frames, fps, grade, z0, z1, cropx)
    out = f'{OUT}/{i:02d}.mp4'
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{t0}', '-t', f'{need:.3f}', '-i', f'{SRC}/{fn}',
           '-an', '-vf', vf, '-frames:v', str(frames), '-c:v', 'libx264', '-preset', 'slow', '-crf', '12',
           '-r', str(FPS), out]
    subprocess.run(cmd, check=True)
    if still:   # middle frame for review
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{frames / FPS / 2:.2f}', '-i', out,
                        '-frames:v', '1', '-vf', 'scale=270:480', f'{OUT}/still_{i:02d}.png'], check=True)
    return out


if __name__ == '__main__':
    from concurrent.futures import ThreadPoolExecutor
    still = 'stills' in sys.argv
    with ThreadPoolExecutor(4) as ex:
        outs = list(ex.map(lambda a: render_shot(*a, still=still), enumerate(SHOTS, 1)))
    t = 0; cuts = []
    for s in SHOTS:
        cuts.append(round(t, 3)); t += s[3] / FPS
    json.dump({'cuts': cuts, 'pic_end': round(t, 3), 'end_frames': END_FRAMES, 'fps': FPS},
              open(f'{WORK}/timeline.json', 'w'), indent=1)
    with open(f'{WORK}/concat.txt', 'w') as f:
        for o in outs: f.write(f"file '{o}'\n")
    print('shots done; cuts at', cuts, 'picture ends', round(t, 2))
