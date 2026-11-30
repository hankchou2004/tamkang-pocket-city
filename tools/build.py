"""Build the site (the campus map on MapLibre), and optionally render check images.

  python tools/build.py                          # _site/: index.html (the map; also at proto/maplibre.html)
  python tools/build.py --check 168,-62          # also six turns and a top view around plot point x,y, by day and by
                                                 # night, each sheet in one image (shots/check.png, shots/check-night.png)
  python tools/build.py --check 168,-62 --zoom 19 --at 2026-11-27T18:30 --wx rain
  python tools/build.py --app                    # also the phone app (_site/app/) and the development page (_site/dev/),
                                                 # both from the local-only app/ and dev/ folders

The page: vendor/three (three.js r159, MIT), proto/kit3d.js (the drawing parts as 3D geometry), the landmark files
(landmarks/, joined in name order, 00-common.js first, into build/landmarks.js), proto/maplibre.js and proto/maplibre.html.
Check images need Node 22+ and Chrome (tools/shot.mjs); set $CHROME if Chrome is not found on its own."""
import argparse, glob, json, os, shutil, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(cmd):
    env = {**os.environ, 'PYTHONUTF8': '1'}
    r = subprocess.run(cmd, cwd=ROOT, env=env)
    if r.returncode: sys.exit(r.returncode)


def join_landmarks():
    os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True)
    parts = sorted(glob.glob(os.path.join(ROOT, 'landmarks', '*.js')))
    text = '\n'.join(f'/* ===== {os.path.basename(p)} ===== */\n' + open(p, encoding='utf-8').read() for p in parts)
    out = os.path.join(ROOT, 'build', 'landmarks.js')
    open(out, 'w', encoding='utf-8', newline='\n').write(text)
    return out, len(parts)


def campus_zones():
    """The campus outline and the area tints (work/campus-boundary.json, work/zones.json) in plot metres."""
    plot = json.load(open(os.path.join(ROOT, 'work', 'plot.json'), encoding='utf-8'))
    import math
    kx, ky = 111320 * math.cos(math.radians(plot['lat'])), 110574
    cr, sr = math.cos(math.radians(-plot['rotation'])), math.sin(math.radians(-plot['rotation']))
    def P(lat, lon):
        x, y = (lon - plot['lon']) * kx, (lat - plot['lat']) * ky
        return [round(x * cr - y * sr, 2), round(x * sr + y * cr, 2)]
    campus = [P(p['lat'], p['lon']) for p in json.load(open(os.path.join(ROOT, 'work', 'campus-boundary.json'), encoding='utf-8'))]
    zones = []
    for z in json.load(open(os.path.join(ROOT, 'work', 'zones.json'), encoding='utf-8'))['zones']:
        pts = json.load(open(os.path.join(ROOT, 'work', z['file']), encoding='utf-8')) if z.get('file') else [{'lat': a, 'lon': b} for a, b in z['ring']]
        zones.append({k: z[k] for k in ('id', 'name', 'colour', 'edge')} | {'ring': [P(p['lat'], p['lon']) for p in pts]})
    return campus, zones


def bus_routes():
    """the bus routes that serve the campus (work/bus_routes.json, made by tools/bus_routes.py), or none"""
    p = os.path.join(ROOT, 'work', 'bus_routes.json')
    return json.load(open(p, encoding='utf-8')).get('routes', []) if os.path.exists(p) else []


def car_roads():
    """The roads a car may drive on (work/osm.json highway = primary … residential, service, unclassified, living_street),
    as polylines in plot metres, for the NPC cars (proto/maplibre.js): [{kind, p}]."""
    osm = json.load(open(os.path.join(ROOT, 'work', 'osm.json'), encoding='utf-8'))
    plot = json.load(open(os.path.join(ROOT, 'work', 'plot.json'), encoding='utf-8'))
    import math
    kx, ky = 111320 * math.cos(math.radians(plot['lat'])), 110574
    cr, sr = math.cos(math.radians(-plot['rotation'])), math.sin(math.radians(-plot['rotation']))
    P = lambda la, lo: [round((lo - plot['lon']) * kx * cr - (la - plot['lat']) * ky * sr, 2), round((lo - plot['lon']) * kx * sr + (la - plot['lat']) * ky * cr, 2)]
    ok = {'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'residential', 'service', 'unclassified', 'living_street'}
    out = []
    for e in (osm['elements'] if isinstance(osm, dict) else osm):
        t = e.get('tags', {})
        if e['type'] != 'way' or t.get('highway') not in ok or t.get('access') in ('no', 'private') and t.get('highway') == 'service' and False: continue
        g = e.get('geometry')
        if g and len(g) > 1: out.append({'kind': 'road', 'p': [P(q['lat'], q['lon']) for q in g]})
    return out


def campus_extras(campus, scene):
    """Named things on the campus that neither the scene nor the map's own tiles list (work/osm.json), one entry per name:
    [{name, kind, rings (plot metres), at}]:
      - car, scooter and bicycle parks (amenity=parking / motorcycle_parking / bicycle_parking): the tiles name only some
        of them, and drop the letter of B區停車場;
      - the aircraft on show (historic=aircraft: C-45, F-100A…);
      - named lawns and squares (landuse=grass / recreation_ground, place=square, leisure=common): 牧羊草坪, 水舞廣場…;
      - named buildings the scene left out (鐘塔, mapped on a layer of its own)."""
    in_scene = {b['id'] for b in scene['buildings']} | {b.get('of') for b in scene['buildings']}
    osm = json.load(open(os.path.join(ROOT, 'work', 'osm.json'), encoding='utf-8'))
    plot = json.load(open(os.path.join(ROOT, 'work', 'plot.json'), encoding='utf-8'))
    import math
    kx, ky = 111320 * math.cos(math.radians(plot['lat'])), 110574
    cr, sr = math.cos(math.radians(-plot['rotation'])), math.sin(math.radians(-plot['rotation']))
    def P(lat, lon):
        x, y = (lon - plot['lon']) * kx, (lat - plot['lat']) * ky
        return [round(x * cr - y * sr, 2), round(x * sr + y * cr, 2)]
    def inside(p, ring):
        c = False
        for i in range(len(ring)):
            a, b = ring[i], ring[i - 1]
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        return c
    els = osm['elements'] if isinstance(osm, dict) else osm
    nodes = {e['id']: e for e in els if e['type'] == 'node'}
    out = {}
    for e in els:
        t = e.get('tags', {})
        if not t.get('name') or (t.get('highway') and not t.get('area')): continue
        kind = (t.get('amenity') if t.get('amenity') in ('parking', 'motorcycle_parking', 'bicycle_parking') else
                'aircraft' if t.get('historic') == 'aircraft' else
                t.get('landuse') if t.get('landuse') in ('grass', 'recreation_ground') else
                'square' if t.get('place') == 'square' or t.get('leisure') == 'common' else
                (t.get('man_made') or 'building') if 'building' in t and e['type'] == 'way' and 'w%d' % e['id'] not in in_scene else None)
        if not kind: continue
        if e['type'] == 'node': ring, at = None, P(e['lat'], e['lon'])
        elif not e.get('geometry') and e.get('bounds'):   # a relation: the middle of its bounds
            b = e['bounds']; ring, at = None, P((b['minlat'] + b['maxlat']) / 2, (b['minlon'] + b['maxlon']) / 2)
        else:
            pts = e.get('geometry') or [nodes[n] for n in e.get('nodes', []) if n in nodes]   # Overpass gives the ways' points as geometry
            if len(pts) < 3: continue
            ring = [P(p['lat'], p['lon']) for p in pts]
            if ring[0] == ring[-1]: ring = ring[:-1]
            at = [round(sum(p[0] for p in ring) / len(ring), 2), round(sum(p[1] for p in ring) / len(ring), 2)]
        if not inside(at, campus): continue
        g = out.setdefault(t['name'], {'name': t['name'], 'kind': kind, 'rings': [], 'at': at})
        if ring: g['rings'].append(ring)
    return list(out.values())


def building_status():
    """docs/buildings.md as {name: {status, note}} for the development page's list: 照片 (drawn after photos, close to the
    real building), 文字 / 部分示意 / 示意 (drawn, partly or wholly assumed). A row naming several things (a、b) gives each."""
    out = {}
    for line in open(os.path.join(ROOT, 'docs', 'buildings.md'), encoding='utf-8'):
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if len(cells) < 4 or not cells[0][:2].isdigit(): continue
        for name in cells[1].split('、'):
            name = name.split('（')[0].strip()
            if name: out[name] = {'status': cells[2], 'note': cells[3].replace('**', '')}
    return out


def build_page(site='_site'):
    """The map: OpenFreeMap's vector tiles on MapLibre, the campus drawn by three.js in a MapLibre custom layer.
    Writes site/index.html and the same page at site/proto/maplibre.html."""
    lm, n = join_landmarks()
    read = lambda *p: open(os.path.join(ROOT, *p), encoding='utf-8').read()
    three = read('vendor', 'three', 'three.min.js')
    three = '0,' + three[three.index('/**'):] if three.startswith('console.warn') else three   # drop the r150+ deprecation notice
    js = lambda s: '<script>' + chr(10) + s.replace('</script', '<' + chr(92) + '/script') + chr(10) + '</script>' + chr(10)
    scene = json.load(open(os.path.join(ROOT, 'work', 'scene.json'), encoding='utf-8'))
    city = json.load(open(os.path.join(ROOT, 'work', 'city.json'), encoding='utf-8'))
    campus, zones = campus_zones()
    live = json.load(open(os.path.join(ROOT, 'work', 'live.json'), encoding='utf-8'))
    cfg = {k: live[k] for k in ('place', 'bases', 'months', 'weathers', 'levels', 'wmo', 'fallback', 'note')}
    # the 2D view's pictograms (tools/fetch_icons.py): CNS16282, Taiwan Design Research Institute, CC BY 4.0
    ip = os.path.join(ROOT, 'work', 'icons.json')
    icons = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {'icons': {}}
    # names, categories and left-out repeats of the campus list (work/places.json)
    ep = os.path.join(ROOT, 'work', 'places.json')
    edits = json.load(open(ep, encoding='utf-8')) if os.path.exists(ep) else None
    blocks = (js(three) + js('const SCENE=' + json.dumps(scene, ensure_ascii=False, separators=(',', ':')) + ';' + chr(10) +
                             'const CITY=' + json.dumps(city, ensure_ascii=False, separators=(',', ':')) + ';' + chr(10) +
                             'const CAMPUS=' + json.dumps(campus) + ';' + chr(10) +
                             'const ZONES=' + json.dumps(zones, ensure_ascii=False) + ';' + chr(10) +
                             'const LIVE_CFG=' + json.dumps(cfg, ensure_ascii=False) + ';' + chr(10) +
                             'const POI_ICONS=' + json.dumps(icons, ensure_ascii=False, separators=(',', ':')) + ';' + chr(10) +
                             'const PLACE_EDITS=' + json.dumps(edits, ensure_ascii=False, separators=(',', ':')) + ';' + chr(10) +
                             'const CAMPUS_EXTRAS=' + json.dumps(campus_extras(campus, scene), ensure_ascii=False, separators=(',', ':')) + ';' + chr(10) +
                             'const CAR_ROADS=' + json.dumps(car_roads(), separators=(',', ':')) + ';' + chr(10) +
                             'const BUS_ROUTES=' + json.dumps(bus_routes(), ensure_ascii=False, separators=(',', ':')) + ';') +
              js(read('proto', 'kit3d.js')) + js(open(lm, encoding='utf-8').read()) + js(read('proto', 'maplibre.js')))
    html = read('proto', 'maplibre.html').replace('<!--BLOCKS-->', blocks)
    for out in (os.path.join(ROOT, site, 'proto', 'maplibre.html'), os.path.join(ROOT, site, 'index.html')):
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w', encoding='utf-8').write(html)
    print(f'Built {site}/index.html ({len(html) // 1024} KB, also at proto/maplibre.html), {n} landmark files')
    return html


def build_app(site='_site'):
    """The phone app (site/app/: the map with the PWA links, manifest, service worker and icons from app/) and the
    development page (site/dev/: the map in a phone frame, the environment panel and the campus list). app/ and dev/
    are kept out of the repository: without them, the app page is built alone."""
    html = build_page(site)
    has_shell = os.path.isfile(os.path.join(ROOT, 'app', 'head.html'))
    if has_shell:
        i = html.index('</head>'); html = html[:i] + open(os.path.join(ROOT, 'app', 'head.html'), encoding='utf-8').read() + html[i:]
    os.makedirs(os.path.join(ROOT, site, 'app'), exist_ok=True)
    open(os.path.join(ROOT, site, 'app', 'index.html'), 'w', encoding='utf-8').write(html)
    if has_shell:
        for f in ('manifest.webmanifest', 'sw.js', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'):
            shutil.copyfile(os.path.join(ROOT, 'app', f), os.path.join(ROOT, site, 'app', f))
    if os.path.isfile(os.path.join(ROOT, 'dev', 'index.html')):
        os.makedirs(os.path.join(ROOT, site, 'dev'), exist_ok=True)
        shutil.copyfile(os.path.join(ROOT, 'dev', 'index.html'), os.path.join(ROOT, site, 'dev', 'index.html'))
        json.dump(building_status(), open(os.path.join(ROOT, site, 'dev', 'status.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'App in {site}/app/, development page in {site}/dev/ (serve with: python dev/server.py)')
    else:
        print(f'No dev/ folder: built {site}/app/ only')


def check(site, at_xy, zoom, at, wx):
    """Six turns and a top view around plot point x,y (tools/shot.mjs), by day (or --at / --wx) and at night."""
    shot = lambda when, weather, name: run(['node', os.path.join(ROOT, 'tools', 'shot.mjs'), os.path.join(ROOT, site),
                                            '--at', at_xy, '--zoom', str(zoom), '--time', when, '--wx', weather, '--out', os.path.join(ROOT, 'shots', name)])
    shot(at or '2026-11-27T12:00', wx or 'clear', 'check')
    shot('2026-11-27T19:30', 'clear', 'check-night')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--app', action='store_true', help='also the phone app and the development page (local app/, dev/)')
    ap.add_argument('--check', metavar='X,Y', help='plot metres: render six turns and a top view around this point, by day and night')
    ap.add_argument('--zoom', type=float, default=18.6, help='map zoom for --check (default 18.6: about 100 m across a phone)')
    ap.add_argument('--at', help='--check: the moment, e.g. 2026-11-27T18:30 (Taiwan time)')
    ap.add_argument('--wx', help='--check: the weather, clear / drizzle / rain / fog')
    ap.add_argument('--site', default='_site', help='output folder (default _site)')
    ap.add_argument('--site-pages', action='store_true', help=argparse.SUPPRESS)   # the old name of the default build
    a = ap.parse_args()
    build_app(a.site) if a.app else build_page(a.site)
    if a.check: check(a.site, a.check, a.zoom, a.at, a.wx)


if __name__ == '__main__':
    main()
