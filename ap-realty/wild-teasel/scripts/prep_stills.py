"""Crop + grade the client's photos into the stills used by the film.
Usage: python3 -I scripts/prep_stills.py <drive_dir>
Crop boxes are fractions of the source (x0, y0, x1, y1); output size (w, h)."""
import subprocess, sys, os
SRC = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'stills')
AI = os.path.join(HERE, '..', 'ai_in')
GRADE = ("eq=contrast=1.05:saturation=1.06:gamma=1.01,"
         "colorbalance=rs=0.02:bs=-0.03:rm=0.02:bm=-0.02:rh=0.015:bh=-0.02")

def crop(img, box, size, dst):
    x0, y0, x1, y1 = box
    w, h = size
    vf = (f"crop=iw*{x1-x0}:ih*{y1-y0}:iw*{x0}:ih*{y0},"
          f"scale={w}:{h}:flags=lanczos,{GRADE}")
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(SRC, f'img{img}.jpeg'),
                    '-vf', vf, '-q:v', '2', dst], check=True)

# full-bleed stills (9:16, oversized for camera moves)
FULL = {
    'entrance':  ('02', (0.25, 0.0, 1.0, 1.0), (1620, 2880)),   # brass AP + WILD TEASEL letters
    'facade':    ('24', (0.125, 0.0, 0.875, 1.0), (1215, 2160)), # fins + curved balconies (low-res source)
    'living':    ('18', (0.0, 0.0, 0.75, 1.0), (1350, 2400)),    # crop excludes the worker on the right
    'apsign':    ('08', (0.125, 0.0, 0.875, 1.0), (1350, 2400)),
    'lobby':     ('30', (0.33, 0.0, 0.7525, 1.0), (1215, 2160)), # landscape source -> soft; see notes
}
# diptych frames (landscape crops, 1080x940 visible + drift room)
DIP = {
    'lounge':   ('34', (0.0, 0.0, 1.0, 1.0), (1253, 940)),
    'steps':    ('35', (0.0, 0.0, 1.0, 1.0), (1253, 940)),
    'sofas':    ('26', (0.0, 0.0, 1.0, 1.0), (1253, 940)),
    'pebbles':  ('28', (0.0, 0.0, 1.0, 1.0), (1253, 940)),
}
# start frames for AI motion (9:16 unless noted)
AIN = {
    'canopy':  ('04', (0.125, 0.0, 0.875, 1.0), (1080, 1920)),
    'tower':   ('21', (0.125, 0.0, 0.875, 1.0), (1080, 1920)),
    'bedroom': ('17', (0.2, 0.0, 0.95, 1.0), (1080, 1920)),
    'rooftop': ('03', (0.125, 0.0, 0.875, 1.0), (1080, 1920)),
    'sofas':   ('26', (0.0, 0.0, 1.0, 1.0), (1280, 960)),
}
for name, (img, box, size) in {**FULL, **DIP}.items():
    crop(img, box, size, os.path.join(OUT, f'{name}.jpg'))
for name, (img, box, size) in AIN.items():
    crop(img, box, size, os.path.join(AI, f'{name}.jpg'))
print('ok')
