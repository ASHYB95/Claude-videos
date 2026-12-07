# Build index.html from src/index.src.html, inlining the brand SVGs (renders can't fetch at runtime).
# Usage: python3 scripts/build.py
import os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def svg(name):
    s = open(os.path.join(root, 'brand', name), encoding='utf-8').read()
    s = re.sub(r'<\?xml[^>]*\?>', '', s).strip()
    return s
parts = {'TEASEL': 'teasel.svg', 'WM': 'wt-wordmark.svg', 'MONO': 'ap-mono.svg', 'REALTY': 'ap-realty.svg', 'TAG': 'ap-tag.svg'}
html = open(os.path.join(root, 'src', 'index.src.html'), encoding='utf-8').read()
# the wordmark is used twice: give each copy unique glyph ids so <use> refs don't collide
n = {'WM': 0}
def rep(m):
    k = m.group(1)
    s = svg(parts[k])
    if k == 'WM':
        n['WM'] += 1
        p = f'w{n["WM"]}-'
        s = re.sub(r'id="([^"]+)"', lambda q: f'id="{p}{q.group(1)}"', s)
        s = re.sub(r'(xlink:href|href)="#([^"]+)"', lambda q: f'{q.group(1)}="#{p}{q.group(2)}"', s)
    return s
html = re.sub(r'\{\{(\w+)\}\}', rep, html)
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(html)
print('index.html', len(html))
