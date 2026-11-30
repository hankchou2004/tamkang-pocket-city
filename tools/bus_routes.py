"""Fetch the bus routes that serve the campus (756, 紅27, 紅28) from OpenStreetMap, through the Overpass API, into
work/bus_routes.json: for each route variant (one way of a route) its ref, name, the line it runs (lon/lat, the ways
joined in order) and its stops. tools/build.py puts them on the page as BUS_ROUTES; the development page shows them.

    python tools/bus_routes.py            # needs the internet; re-run when the routes change in OpenStreetMap
"""
import json, os, sys, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'work', 'bus_routes.json')
REFS = ['756', '紅27', '紅28']
QUERY = '''[out:json][timeout:90];
area["name"="淡水區"]["boundary"="administrative"]->.a;
rel(area.a)["type"="route"]["route"="bus"]["ref"~"^(%s)$"];
out geom;''' % '|'.join(REFS)


def fetch():
    req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data': QUERY}).encode(),
                                 headers={'User-Agent': 'pocket-city-campus-map/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def chain(ways):
    """the member ways' lines joined end to end, in member order, each turned round when needed"""
    line = []
    for w in ways:
        g = [(round(p['lon'], 6), round(p['lat'], 6)) for p in w]
        if not g: continue
        if not line: line = g; continue
        if line[-1] == g[0]: line += g[1:]
        elif line[-1] == g[-1]: line += g[::-1][1:]
        elif line[0] == g[-1] and len(line) == len(ways[0]): line = g + line[1:]
        elif line[0] == g[0] and len(line) == len(ways[0]): line = g[::-1] + line[1:]
        else: line += g   # a gap in the data: carry on
    return line


def main():
    data = fetch()
    routes = []
    for r in data.get('elements', []):
        t = r.get('tags', {})
        ways = [m['geometry'] for m in r.get('members', []) if m.get('type') == 'way' and m.get('role', '') in ('', 'forward', 'backward') and m.get('geometry')]
        stops = [{'name': '', 'at': [round(m['lon'], 6), round(m['lat'], 6)]} for m in r.get('members', []) if m.get('type') == 'node' and m.get('role', '').startswith(('stop', 'platform')) and 'lon' in m]
        routes.append({'id': r['id'], 'ref': t.get('ref', ''), 'name': t.get('name', ''), 'from': t.get('from', ''), 'to': t.get('to', ''),
                       'colour': t.get('colour', ''), 'line': chain(ways), 'stops': stops})
    routes.sort(key=lambda x: (REFS.index(x['ref']) if x['ref'] in REFS else 99, x['name']))
    json.dump({'source': 'OpenStreetMap contributors (ODbL), via the Overpass API', 'routes': routes}, open(OUT, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    for x in routes: print(x['ref'], x['name'], len(x['line']), 'points', len(x['stops']), 'stops')
    if not routes: print('no routes found', file=sys.stderr); sys.exit(1)


if __name__ == '__main__':
    main()
