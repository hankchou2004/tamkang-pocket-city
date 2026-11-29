"""Fetch the public pictograms the MapLibre page's 2D view uses for buildings and facilities into work/icons.json.

The icons are Taiwan's national standard CNS16282 public pictograms (圖形符號－一般公共及基本安全圖標), published by the
Taiwan Design Research Institute (台灣設計研究院) under CC BY 4.0: https://www.tdri.org.tw/zh-TW/design-resource/CNS16282
The SVG files come from the index at https://icons.odportal.tw/ (台灣公共圖標, which hosts the same files).

Each icon keeps only its paths: [d, colour, fill-rule], colour 'k' for the dark figure (drawn in the page's icon colour)
or 'w' for white parts (drawn in the icon's background colour). Rerun after changing USE:
    python tools/fetch_icons.py
"""
import json, os, re, subprocess, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = 'https://icons.odportal.tw/icons.json'
SVG = 'https://icons.odportal.tw/svg/'
# the icons the campus needs (see iconFor in proto/maplibre.js)
USE = ['A001', 'A002', 'A007', 'A025', 'A059', 'A060', 'A061', 'B007', 'B015', 'B017', 'C007', 'C017',
       'D001', 'D002', 'D003', 'D005', 'D006', 'E001', 'E002', 'E003', 'E008', 'E013', 'E015']


def get(url):   # curl: the host turns away Python's own client
    r = subprocess.run(['curl', '-sfL', url], capture_output=True, check=True)
    return r.stdout.decode('utf-8')


def colour(fill):
    m = re.match(r'rgb\(([\d.]+)%,\s*([\d.]+)%,\s*([\d.]+)%\)', fill or '')
    if not m: return 'k' if fill not in ('white', '#fff', '#ffffff', 'none') else ('w' if fill != 'none' else None)
    return 'w' if sum(float(v) for v in m.groups()) / 3 > 50 else 'k'


def main():
    index = {i['id']: i for i in json.loads(get(INDEX))['icons']}
    out = {}
    for k in USE:
        i = index[k]
        svg = get(SVG + urllib.parse.quote(i['path'] + '/' + i['variants'][0]['svg']))
        size = float(re.search(r'viewBox="0 0 ([\d.]+) ', svg).group(1))
        paths = []
        for tag in re.findall(r'<path\b[^>]*>', svg):
            d = re.search(r'\bd="([^"]+)"', tag).group(1)
            fill = re.search(r'\bfill="([^"]+)"', tag)
            rule = re.search(r'\bfill-rule="([^"]+)"', tag)
            c = colour(fill.group(1) if fill else None)
            if c is None: continue
            d = re.sub(r'(\d+\.\d{2})\d+', r'\1', d)   # two decimals is plenty at this size
            paths.append([d, c, rule.group(1) if rule else 'nonzero'])
        out[k] = {'zh': i['name_zh'], 'en': i['name_en'], 'size': size, 'paths': paths}
        print(k, i['name_en'], len(paths), 'paths')
    with open(os.path.join(ROOT, 'work', 'icons.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump({'source': 'CNS16282, Taiwan Design Research Institute, CC BY 4.0', 'icons': out}, f, ensure_ascii=False, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
