"""Line drawing of a wild teasel (brand motif). Writes brand/teasel.svg.
Every path has pathLength=1 so it can be drawn on with stroke-dashoffset 1 -> 0."""
import math, os
P = []  # (class, d)

def f(v): return f'{v:.1f}'

def head(cx, cy, rx, ry, k=1.0):
    """Spiny egg-shaped head: outline with spikes, diamond lattice inside, bracts below."""
    # egg outline: wider at the bottom
    def r_at(t):  # t: angle, 0 = top
        y = -math.cos(t); x = math.sin(t)
        w = rx * (1 + 0.12 * y)          # wider at bottom (y>0 bottom)
        return cx + x * w, cy + y * ry
    pts = []
    N = 44
    for i in range(N + 1):
        t = 2 * math.pi * i / N
        x, y = r_at(t)
        if i % 2:  # spike: push outward along the normal
            dx, dy = x - cx, (y - cy) * (rx / ry)
            L = math.hypot(dx, dy) or 1
            x += dx / L * 6 * k; y += dy / L * 6 * k * (ry / rx) * 0.6
        pts.append((x, y))
    P.append(('head', 'M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in pts)))
    # diamond lattice: two families of diagonals clipped to the egg (approx. ellipse)
    def clip(x0, y0, dx, dy):
        # intersect line p = (x0,y0)+s(dx,dy) with ellipse ((x-cx)/rx)^2+((y-cy)/ry)^2=1 (shrunk 0.9)
        a, b = rx * .88, ry * .9
        A = (dx / a) ** 2 + (dy / b) ** 2
        B = 2 * ((x0 - cx) * dx / a ** 2 + (y0 - cy) * dy / b ** 2)
        C = ((x0 - cx) / a) ** 2 + ((y0 - cy) / b) ** 2 - 1
        D = B * B - 4 * A * C
        if D <= 0: return None
        s1, s2 = (-B - math.sqrt(D)) / (2 * A), (-B + math.sqrt(D)) / (2 * A)
        return (x0 + s1 * dx, y0 + s1 * dy, x0 + s2 * dx, y0 + s2 * dy)
    step = 11 * k
    for sgn in (1, -1):
        for j in range(-12, 13):
            seg = clip(cx + j * step, cy, sgn * 0.55, 1)
            if seg and math.hypot(seg[2] - seg[0], seg[3] - seg[1]) > 8 * k:
                P.append(('seed', f'M{f(seg[0])},{f(seg[1])} L{f(seg[2])},{f(seg[3])}'))
    # bracts: long, thin, curving up and out past the head
    base = cy + ry + 4 * k
    for side in (-1, 1):
        for reach, lift, bend in [(1.0, 1.15, .5), (.78, .7, .45), (.55, .35, .4)]:
            ex = cx + side * rx * 2.6 * reach
            ey = base - ry * 2.0 * lift
            P.append(('bract', f'M{f(cx)},{f(base)} C{f(cx + side * rx * .9 * reach)},{f(base - 6*k)} '
                               f'{f(cx + side * rx * 2.2 * reach)},{f(base - ry * bend)} {f(ex)},{f(ey)}'))
    return base

def leaf(x, y, side, length, width, angle):
    """Lanceolate leaf from (x,y) pointing up-and-out at `angle` degrees from vertical."""
    a = math.radians(angle) * side
    ux, uy = math.sin(a), -math.cos(a)      # along leaf
    nx, ny = -uy, ux                         # normal
    tx, ty = x + ux * length, y + uy * length
    def pt(s, w): return x + ux * s + nx * w, y + uy * s + ny * w
    c1 = pt(length * .25, width); c2 = pt(length * .7, width * .9)
    d1 = pt(length * .7, -width * .7); d2 = pt(length * .25, -width * .8)
    P.append(('leaf', f'M{f(x)},{f(y)} C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(tx)},{f(ty)} '
                      f'C{f(d1[0])},{f(d1[1])} {f(d2[0])},{f(d2[1])} {f(x)},{f(y)}'))
    m = pt(length * .85, width * .05)
    P.append(('vein', f'M{f(x)},{f(y)} Q{f(pt(length*.45, width*.15)[0])},{f(pt(length*.45, width*.15)[1])} {f(m[0])},{f(m[1])}'))

# main stem + head
b = head(120, 132, 27, 52)
P.insert(0, ('stem', f'M120,640 C122,560 116,420 120,{b:.0f}'))
# side branch with a smaller head
b2 = head(196, 268, 16, 31, .62)
P.insert(1, ('stem', f'M119,400 C140,380 182,350 196,{b2:.0f}'))
# leaves: opposite pairs fused at the stem
for y, L, W, ang in [(490, 118, 20, 52), (400, 84, 15, 46)]:
    for side in (-1, 1):
        leaf(120, y, side, L, W, ang)
body = '\n'.join(f'<path class="t-{c}" pathLength="1" d="{d}"/>' for c, d in P)
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 640" fill="none" stroke="currentColor" '
       f'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">\n{body}\n</svg>\n')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'brand', 'teasel.svg')
open(out, 'w').write(svg); print(len(P), 'paths')
