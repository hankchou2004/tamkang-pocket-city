/* The campus on a MapLibre map, every building drawn in the Pocket City manner, with the phone app's features.
   - Ground (roads, water, green, labels): OpenFreeMap vector tiles, restyled in the paper palette; the map has no edge.
     The campus zone (work/zones.json) is a tinted area with a double edge line.
   - Inside the plot: the buildings and trees as on the 3D page (hand-built landmarks through proto/kit3d.js, the other
     outlines from scene.json with city.json's style rules, the trees, lamps, benches, people and cars).
   - Outside the plot: the buildings in the loaded tiles, drawn with the same generic building code, a slice per frame.
   - The real sun for 淡水 now (shadows inside the plot), dusk and night (windows and lanterns light
     up, the map darkens), the weather now from Open-Meteo (rain, drizzle, fog), ?at= and ?wx= to fix them.
   - The app's interface: the title card with the weather, a tap on a building flies to it, the button back to the campus.
   Data in the page: SCENE (plot metres), CITY, CAMPUS, ZONES, LIVE_CFG, LANDMARKS. */
(() => {
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SEASON = window.SEASON = { id: 'summer-clear-0', leaves: 'summer', night: 0 };   // the landmarks read the season
const META = SCENE.meta, ROT = META.rotation * Math.PI / 180, HALF = META.half;
const phone = innerWidth <= 760 || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 760);
// plot metres <-> longitude/latitude (as tools/build.py: metres east/north of the plot centre, turned by the plot's rotation)
const KX = 111320 * Math.cos(META.lat * Math.PI / 180), KY = 110574;
const toLngLat = ([x, y]) => { const e = x * Math.cos(ROT) - y * Math.sin(ROT), n = x * Math.sin(ROT) + y * Math.cos(ROT); return [META.lon + e / KX, META.lat + n / KY]; };
const toPlot = ([lng, lat]) => { const e = (lng - META.lon) * KX, n = (lat - META.lat) * KY; return [e * Math.cos(ROT) + n * Math.sin(ROT), -e * Math.sin(ROT) + n * Math.cos(ROT)]; };
const enToPlot = (e, n) => [e * Math.cos(ROT) + n * Math.sin(ROT), -e * Math.sin(ROT) + n * Math.cos(ROT)];

/* ---------------- colours by day and night (the 2D kit's night colouring) ---------------- */
const nightHex = (c, k, wet = 0) => { let [r, g, b] = hex2rgb(c); if (wet) { r *= .93; g *= .94; b *= .96; }
  return rgb2hex([r * (1 - .5 * k) + .047 * k, g * (1 - .52 * k) + .063 * k, b * (1 - .4 * k) + .157 * k]); };

/* ---------------- the base map, in the paper palette ---------------- */
const PAPER = '#f6f3e9', GRASS = '#bcd59b', WOOD = '#a9c98a', WATER = '#94c0c2', ROAD = '#fffcf2', ROAD_EDGE = '#cbbfae', BLOCK = '#eee6d6', INK = '#263c35';
const PAINTS = [];   // [layer, property, day colour, is ground]: recoloured for dusk, night and rain
function restyle(map) {
  const set = (id, prop, c, ground = true) => { PAINTS.push([id, prop, c, ground]); map.setPaintProperty(id, prop, c); };
  for (const l of map.getStyle().layers) {
    const id = l.id, sl = l['source-layer'] || '';
    try {
      if (l.type === 'background') set(id, 'background-color', PAPER);
      else if (sl === 'water' && l.type === 'fill') set(id, 'fill-color', WATER);
      else if (sl === 'waterway' && l.type === 'line') set(id, 'line-color', WATER);
      else if ((sl === 'park' || sl === 'landcover' || sl === 'landuse') && l.type === 'fill') {
        const green = /wood|forest|grass|park|pitch|cemetery|garden/.test(id);
        set(id, 'fill-color', /wood|forest/.test(id) ? WOOD : green ? GRASS : '#ece5d4');
        // other land use (homes, schools, hospitals) stays paper, as on the 3D page, so the campus zone shows
        map.setPaintProperty(id, 'fill-opacity', /wood|forest/.test(id) ? .9 : green ? .8 : 0);
      }
      else if (sl === 'transportation' && l.type === 'line') set(id, 'line-color', /casing|outline/.test(id) ? ROAD_EDGE : /rail/.test(id) ? '#b9aea3' : ROAD);
      else if (sl === 'building' && l.type === 'fill') set(id, 'fill-color', BLOCK);
      else if (/shield/.test(id)) map.setLayoutProperty(id, 'visibility', 'none');   // route number plates: white boxes at night, of little use on a campus map
      // labels and icons are what people look for: dark text with a thick light outline, so they stand clear of the buildings
      else if (l.type === 'symbol') { map.setPaintProperty(id, 'text-color', INK); map.setPaintProperty(id, 'text-halo-color', '#fffcf2'); map.setPaintProperty(id, 'text-halo-width', 1.8); map.setPaintProperty(id, 'text-halo-blur', .3); }
    } catch (_) {}
  }
}
// the campus zone: a tint on the ground (under the roads) and a double edge line
function addZones(map) {
  const layers = map.getStyle().layers, firstRoad = layers.find(l => l['source-layer'] === 'transportation');
  const firstGround = layers.find(l => l.type === 'fill' && ['park', 'landcover', 'landuse'].includes(l['source-layer']));   // the tint goes under the lawns
  for (const z of ZONES) {
    const r = z.ring.map(toLngLat); if (r.length < 3) continue;
    const ring = r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? r : [...r, r[0]];
    map.addSource('zone-' + z.id, { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } } });
    map.addLayer({ id: 'zone-' + z.id, type: 'fill', source: 'zone-' + z.id, paint: { 'fill-color': z.colour, 'fill-opacity': .9 } }, (firstGround || firstRoad || {}).id);
    map.addLayer({ id: 'zone-' + z.id + '-edge', type: 'line', source: 'zone-' + z.id, paint: { 'line-color': z.edge, 'line-width': 2.2, 'line-gap-width': 2.5, 'line-opacity': .9 } }, firstRoad && firstRoad.id);
    PAINTS.push(['zone-' + z.id, 'fill-color', z.colour, true], ['zone-' + z.id + '-edge', 'line-color', z.edge, false]);
  }
}
let lastNight = 0, lastWet = false;
function paintMap(night, wet) {
  lastNight = night; lastWet = wet;
  if (!styleReady) return;   // the style is still loading: applyLook() paints with these once it is in
  for (const [id, prop, c, ground] of PAINTS) try { map.setPaintProperty(id, prop, nightHex(c, night, ground && wet)); } catch (_) {}
  for (const l of map.getStyle().layers) if (l.type === 'symbol' && l.id !== 'area-labels') try {
    map.setPaintProperty(l.id, 'text-color', night > .45 ? '#f4efe2' : INK); map.setPaintProperty(l.id, 'text-halo-color', night > .45 ? '#24332e' : '#fffcf2'); } catch (_) {}
  if (map.getLayer('area-labels')) { map.setPaintProperty('area-labels', 'text-color', ['get', night > .45 ? 'inkN' : 'ink']); map.setPaintProperty('area-labels', 'text-halo-color', night > .45 ? '#2a2320' : '#fff6e6'); }
  if (CAMPUS_NAME) CAMPUS_NAME.classList.toggle('night', night > .45);
}

/* ---------------- drawing in the Pocket City manner ---------------- */
const areaOf = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const inPoly = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
function groundPoly(poly, z, colour) {
  const [outer, ...holes] = poly; if (!outer || outer.length < 3) return;
  const V = r => r.map(p => new THREE.Vector2(p[0], p[1]));
  let tris; try { tris = THREE.ShapeUtils.triangulateShape(V(outer), holes.map(V)); } catch (e) { return; }
  const pts = outer.concat(...holes), rgba = hex2rgb(colour), G = GEO.flat;
  for (const t of tris) for (const i of t) { const p = pts[i]; G.p.push(p[0], p[1], z); G.n.push(0, 0, 1); G.c.push(rgba[0], rgba[1], rgba[2]); G.lit.push(0); }
}
// generic buildings: the style rules from city.json
function matches(c, b) {
  if (!c) return true; const any = (v, x) => (Array.isArray(v) ? v : [v]).includes(x);
  if (c.type && !any(c.type, b.type)) return false; if (c.use && !any(c.use, b.use)) return false;
  if (c.famous !== undefined && !!b.famous !== c.famous) return false; if (c.cut !== undefined && !!b.cut !== c.cut) return false;
  if (c.name && !new RegExp(c.name, 'i').test(b.n || '')) return false;
  const h = b.h ?? (b.lv ? b.lv * LEVEL : null);
  if (c.minH !== undefined && !(h >= c.minH)) return false; if (c.maxH !== undefined && !(h !== null && h <= c.maxH)) return false;
  if (c.minLevels !== undefined && !((b.lv ?? (h ? h / LEVEL : 0)) >= c.minLevels)) return false;
  if (c.maxLevels !== undefined && !((b.lv ?? (h ? h / LEVEL : 99)) <= c.maxLevels)) return false;
  const area = areaOf(b.ring); if (c.minArea !== undefined && !(area >= c.minArea)) return false; if (c.maxArea !== undefined && !(area <= c.maxArea)) return false;
  if (c.unknownHeight !== undefined && (b.h == null && b.lv == null) !== c.unknownHeight) return false;
  return true;
}
function styleFor(b) {
  let s = { facade: 'house', wall: ['#eee2ca'], roofColour: ['#c8c4b8'], roof: 'auto', pitch: 30, eaves: .45, levels: 3, floor: LEVEL, parapet: .5, ...(STYLES.default || {}) };
  for (const rule of STYLES.rules || []) if (matches(rule.if, b)) { s = { ...s, ...rule.set }; if (!rule.more) break; }
  return { ...s, ...((CITY.buildings || {})[b.id] || {}) };
}
const onCampus = b => inPoly(b.obb.c, CAMPUS), PALE = '#f2ede2';
// returns the wall height, for flying to the building
function genericBuilding(b) {
  let st = styleFor(b), body = pickOf(st.wall, b.id);
  if (onCampus(b) && CITY.campus && CITY.campus.wall) { st = { ...st, wall: CITY.campus.wall }; body = pickOf(st.wall, b.id); }   // the campus's own walls
  else if (!onCampus(b)) {   // outside the campus: paler walls, roofs and glass, so the campus buildings stand out
    body = mix(body, PALE, .55);
    st = { ...st, wall: body, flatRoof: mix(pickOf(st.flatRoof || st.roofColour, b.id), PALE, .55), roofColour: mix(pickOf(st.roofColour, b.id), PALE, .45),
      glass: (st.glass || ['#a9bcc1']).map(g => mix(g, body, .6)), frame: mix(st.frame || '#7d7f80', body, .6), trim: st.trim ? mix(st.trim, body, .6) : st.trim };
  }
  const ring = ccw(b.ring);
  const pitched = (st.roof === 'gabled' || st.roof === 'hipped') && b.obb && b.obb.fill >= (st.rectFill ?? .78) && b.obb.W <= (st.maxSpan ?? 22);
  let wall = b.h ? b.h : b.lv ? b.lv * st.floor + (pitched ? 0 : .6) : (st.levels || 3) * st.floor + (pitched ? 0 : .6);
  if (st.height) wall = st.height;
  const z0 = b.min || 0; wall = Math.max(wall, z0 + 2.4);
  walls3d(ring, z0, wall, st, body);
  for (const h of b.holes || []) walls3d(h.slice().reverse(), z0, wall, st, body);
  if (pitched) pitchedRoof3d(b.obb, wall, st, st.roof, pickOf(st.roofColour, b.id));
  else {
    const top = pickOf(st.flatRoof || st.roofColour, b.id);
    groundPoly([ring, ...(b.holes || [])], wall, top); inkLoop(atZ(ring, wall), lineOf(top));
    if (st.parapet && wall - z0 > 5) { const c = b.obb.c, inner = ring.map(p => [c[0] + (p[0] - c[0]) * .985, c[1] + (p[1] - c[1]) * .985]); inkLoop(atZ(inner, wall + .02), mix(top, '#51465a', .3)); }
  }
  return wall;
}
// the oriented box of an outline (the smallest rectangle on a hull edge): centre, long axis, length, width, how much the outline fills
function obbOf(ring) {
  const pts = ring.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = []; for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = lo.slice(0, -1).concat(hi.slice(0, -1)); let best = null;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue;
    const ax = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], nx = [-ax[1], ax[0]];
    let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9;
    for (const p of hull) { const s = p[0] * ax[0] + p[1] * ax[1], t = p[0] * nx[0] + p[1] * nx[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    const A = (s1 - s0) * (t1 - t0); if (best && A >= best.A) continue;
    const sm = (s0 + s1) / 2, tm = (t0 + t1) / 2, c = [ax[0] * sm + nx[0] * tm, ax[1] * sm + nx[1] * tm];
    best = s1 - s0 >= t1 - t0 ? { A, c, ax, L: s1 - s0, W: t1 - t0 } : { A, c, ax: nx, L: t1 - t0, W: s1 - s0 };
  }
  if (!best) { const c = avg(ring); return { c: [c[0], c[1]], ax: [1, 0], L: 1, W: 1, fill: 1 }; }
  return { c: best.c, ax: best.ax, L: best.L, W: best.W, fill: best.A ? areaOf(ring) / best.A : 1 };
}
// trees of the plot (scene.json; the map tiles have no single trees), coloured for the season
const treeMove = i => (typeof EDITS !== 'undefined' && EDITS.moves && EDITS.moves['tree:' + i]) || {};
function treeRule(species) { const T = CITY.trees || {}; for (const r of T.rules || []) if (r.match && new RegExp(r.match, 'i').test(species)) return r; return null; }
function buildTrees(season) {
  const T = CITY.trees || {}, def = T.default || {};
  for (const [i, tr] of (SCENE.trees || []).entries()) {
    const tm = treeMove(i); if (tm.hide) continue;
    if (!inPoly([tr[0], tr[1]], CAMPUS)) continue;   // off the campus: no trees for now (the user)   // moved or removed on the development page ('tree:<i>' in the moves)
    const x = tr[0] + (tm.dx || 0), y = tr[1] + (tm.dy || 0), [, , si, extra] = tr, species = extra || (si >= 0 ? SCENE.species[si] : '') || '';
    if (typeof TREE_CLEAR !== 'undefined' && TREE_CLEAR.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r)) continue;   // a landmark's open ground
    const rule = treeRule(species); let look = { ...def };
    if (rule && rule.mix) { const tot = rule.mix.reduce((s, m) => s + (m.share || 1), 0); let h = hashStr('t' + i) % 1000 / 1000 * tot; for (const m of rule.mix) { h -= m.share || 1; if (h <= 0) { look = { ...look, ...m }; break; } } }
    else if (rule) look = { ...look, ...rule };
    const vary = 1 + ((hashStr('h' + i) % 100) / 100 - .5) * (rule && rule.vary || .3), h = (look.height || 9) * vary, cols = look.colours || ['#7fa868'];
    let col = cols[hashStr('c' + i) % cols.length];
    if (season === 'spring' && look.blossom) col = look.blossom; else if (season === 'spring' && look.spring) col = look.spring;
    else if (season === 'monsoon' && !look.evergreen && look.autumn) col = mix(col, look.autumn, .4);
    stick([x, y, 0], [x, y, h * .55], .18 * vary, '#9b795d');
    if (look.style === 5) { for (let k = 0; k < 3; k++) { const r0 = h * (.32 - k * .08), z0 = h * (.25 + k * .22); peak(polygon(x, y, r0, 8), z0, [x, y, z0 + h * .38], col); } }
    else { const r = h * .3; ball([x, y, h * .66], r, soft(col)); ball([x + r * .45, y - r * .2, h * .56], r * .72, soft(mix(col, '#ffffff', .06))); ball([x - r * .4, y + r * .3, h * .58], r * .7, soft(mix(col, '#51465a', .06))); }
  }
}
// benches, bus stops and street lamps (with their pools of light at night)
const LAMP = CITY.lamp || {};
function solidBox(fp, z0, z1, col) { loft(atZ(fp, z0), atZ(fp, z1), col); shape(atZ(fp, z1), col, .5); }
function lampPost(x, y) { const h = LAMP.height || 6; stick([x, y, 0], [x, y, h], .08, LAMP.colour || '#6c716e'); ball([x, y, h + .1], .3, '#fff3c4'); lightPool(x, y, 5, '#ffcf7a', .45); }
function buildFurniture() {
  for (const f of SCENE.furniture || []) {
    if (!inPoly([f.x, f.y], CAMPUS)) continue;   // off the campus: no street furniture for now (the user)
    if (f.k === 'bench') { shape(atZ(rect(f.x, f.y, 1.6, .5), .45), '#9b795d', .4); stick([f.x - .7, f.y, 0], [f.x - .7, f.y, .45], .05, '#6c716e'); stick([f.x + .7, f.y, 0], [f.x + .7, f.y, .45], .05, '#6c716e'); }
    else if (f.k === 'bus_stop' && !(typeof HANDMADE_STOPS !== 'undefined' && HANDMADE_STOPS.some(q => Math.hypot(q[0] - f.x, q[1] - f.y) < 8))) { solidBox(rect(f.x, f.y, 3, 1.4), 2.5, 2.7, '#c9ccc7'); stick([f.x - 1.3, f.y, 0], [f.x - 1.3, f.y, 2.5], .05, '#6c716e'); stick([f.x + 1.3, f.y, 0], [f.x + 1.3, f.y, 2.5], .05, '#6c716e'); }
  }
  if (LAMP.auto !== false) for (const c of SCENE.centerlines || []) { const p = c.p; let carry = 0, side = 1;
    for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      for (let s = 30 - carry; s < L; s += 30) { side = -side; const x = a[0] + ux * s - uy * 6 * side, y = a[1] + uy * s + ux * 6 * side;
        if (Math.abs(x) > HALF - 2 || Math.abs(y) > HALF - 2 || !inPoly([x, y], CAMPUS)) continue; lampPost(x, y); } carry = (carry + L) % 30; } }
  if (typeof LANTERN_AT === 'function') for (const [x, y] of LANTERN_AT()) lightPool(x, y, 3.6, '#ffe7a8', .5);
}

/* ---------------- three.js: the toon material (with the sun's shadows), the façade atlas ---------------- */
const U = {
  uTone: { value: new THREE.Vector3(-.47, -.63, .91).normalize() }, uView: { value: new THREE.Vector3(0, 0, 1) },
  uNight: { value: 0 }, uLitShare: { value: 0 }, uShadowOn: { value: 1 }, uWet: { value: 0 }, uAtlas: { value: null }, uAtlasN: { value: ATLAS.size / ATLAS.tile },
};
const VERT = THREE.ShaderLib.shadow.vertexShader
  .replace('void main() {', `attribute vec3 aCol; attribute float aLit; attribute float aTile; attribute vec2 aUv;
varying vec3 vCol; varying float vLit; varying float vTile; varying vec2 vUv; varying vec3 vWN;
void main() {
  #ifdef USE_INSTANCING_COLOR
  vCol = instanceColor;
  #else
  vCol = aCol;
  #endif
  vLit = aLit; vTile = aTile; vUv = aUv;`)
  .replace('#include <shadowmap_vertex>', '#include <shadowmap_vertex>\n  vWN = normalize(inverseTransformDirection(transformedNormal, viewMatrix));');
const FRAG = `
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 uTone; uniform vec3 uView; uniform float uNight; uniform float uLitShare; uniform float uShadowOn;
uniform sampler2D uAtlas; uniform float uAtlasN;
varying vec3 vCol; varying float vLit; varying float vTile; varying vec2 vUv; varying vec3 vWN;
float ss(float a, float b, float x) { float k = clamp((x - a) / (b - a), 0., 1.); return k * k * (3. - 2. * k); }
vec3 tone3(vec3 base, float d) {
  vec3 m = mix(base, vec3(.5333, .4745, .5922), .18), dk = mix(base, vec3(.4392, .3725, .5059), .33);
  float S = .05, a = ss(.28 - S, .28 + S, d), b = ss(-.30 - S, -.30 + S, d);
  if (a >= 1.) return base; if (b <= 0.) return dk; if (a > 0.) return mix(m, base, a); if (b < 1.) return mix(dk, m, b); return m; }
vec3 nightCol(vec3 c, float k) { return vec3(c.r * (1. - .5 * k) + .047 * k, c.g * (1. - .52 * k) + .063 * k, c.b * (1. - .4 * k) + .157 * k); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 base = vCol;
  if (vTile >= 0.) {
    float col = mod(vTile, uAtlasN), row = floor(vTile / uAtlasN);
    vec2 f = fract(vUv), cell = floor(vUv);
    vec4 t = texture2D(uAtlas, (vec2(col, row) + vec2(.06) + f * .88) / uAtlasN);
    base = t.rgb;
    if (t.a < .4 && uNight > .05) { gl_FragColor = vec4(mix(nightCol(t.rgb, uNight), vec3(1., .851, .541), clamp(uNight * 2.5, 0., 1.)), 1.); return; }   // 宮燈教室: every window lit after dark
    if (t.a < .75 && uNight > .05 && hash2(cell + vec2(vTile * 7.13, vTile)) < uLitShare) { gl_FragColor = vec4(hash2(cell * 1.7) > .5 ? vec3(1., .851, .541) : vec3(1., .906, .659), 1.); return; }
  }
  if (vLit > 1.5 && uNight > .05) { gl_FragColor = vec4(mix(nightCol(base, uNight), vec3(1., .953, .769), clamp(uNight * 2.5, 0., 1.)), 1.); return; }   // lanterns glow after dark
  if (vLit > .5 && vLit < 1.5) { gl_FragColor = vec4(base, 1.); return; }
  vec3 n = normalize(vWN); if (dot(n, uView) < 0.) n = -n;
  float d = dot(n, uTone);
  float sh = uShadowOn > .5 ? getShadowMask() : 1.;
  d = mix(-1., d, sh);
  gl_FragColor = vec4(nightCol(tone3(base, d), uNight), 1.);
}`;
const toon = () => { const m = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights]), vertexShader: VERT, fragmentShader: FRAG, lights: true, side: THREE.DoubleSide });
  for (const k in U) m.uniforms[k] = U[k]; return m; };
const MAT = toon();
const atlasCanvas = document.createElement('canvas'); atlasCanvas.width = atlasCanvas.height = ATLAS.size;
const atlasTex = new THREE.CanvasTexture(atlasCanvas); atlasTex.colorSpace = THREE.NoColorSpace; atlasTex.flipY = false; atlasTex.generateMipmaps = false;
atlasTex.minFilter = THREE.LinearFilter; atlasTex.premultiplyAlpha = false; U.uAtlas.value = atlasTex;
let atlasDrawn = 0;
function drawAtlas() {   // the façade tiles (windows); only new tiles are painted. Alpha marks glass for night windows.
  const N = ATLAS.size / ATLAS.tile, g = atlasCanvas.getContext('2d', { willReadFrequently: true }), T = ATLAS.tile;
  for (let i = atlasDrawn; i < ATLAS.list.length; i++) {
    const t = ATLAS.list[i], x0 = (i % N) * T, y0 = Math.floor(i / N) * T;
    g.fillStyle = t.wall; g.fillRect(x0, y0, T, T);
    const win = (x, y, w, h, frame = t.frame) => { g.fillStyle = frame; g.fillRect(x0 + x - 1, y0 + y - 1, w + 2, h + 2); g.fillStyle = t.glass; g.fillRect(x0 + x, y0 + y, w, h); };
    switch (t.facade) {
      case 'office': win(4, 18, T - 8, 30); g.fillStyle = t.frame; for (let k = 1; k < 3; k++) g.fillRect(x0 + 4 + k * (T - 8) / 3, y0 + 18, 1.5, 30); if (t.trim) { g.fillStyle = t.trim; g.fillRect(x0, y0 + T - 6, T, 6); } break;
      case 'glass': g.fillStyle = t.glass; g.fillRect(x0 + 2, y0 + 2, T - 4, T - 4); g.fillStyle = t.frame; g.fillRect(x0, y0 + T - 5, T, 5); g.fillRect(x0 + T / 2 - 1, y0, 2, T); break;
      case 'apartment': win(14, 16, T - 28, 30); if (t.balcony) { g.fillStyle = mix(t.wall, '#51465a', .25); g.fillRect(x0 + 6, y0 + 44, T - 12, 4); } break;
      case 'civic': win(18, 10, T - 36, 42); if (t.trim) { g.fillStyle = t.trim; g.fillRect(x0, y0 + T - 4, T, 4); } break;
      case 'stucco': win(22, 16, T - 44, 32); if (t.shutters) { g.fillStyle = t.shutters; g.fillRect(x0 + 14, y0 + 16, 7, 32); g.fillRect(x0 + T - 21, y0 + 16, 7, 32); } if (t.trim) { g.fillStyle = t.trim; g.fillRect(x0, y0 + T - 4, T, 4); } break;
      case 'temple': g.fillStyle = t.glass; g.fillRect(x0 + 10, y0 + 16, T - 20, 34); g.fillStyle = mix(t.wall, '#51465a', .35); for (let k = 0; k < 6; k++) g.fillRect(x0 + 8 + k * 8, y0 + 14, 2, 40); g.fillRect(x0 + 6, y0 + 14, T - 12, 2); g.fillRect(x0 + 6, y0 + 52, T - 12, 2); g.fillRect(x0 + 6, y0 + 32, T - 12, 2); break;
      case 'band': g.fillStyle = t.trim || mix(t.wall, '#51465a', .4); g.fillRect(x0, y0 + T - 18, T, 18); break;   // a blank wall with a dark band at each floor
      default: win(22, 20, T - 44, 26);
    }
    const img = g.getImageData(x0, y0, T, T), gl = hex2rgb(t.glass).map(v => Math.round(v * 255)), glassA = t.facade === 'temple' ? 64 : 128;
    for (let p = 0; p < img.data.length; p += 4) if (Math.abs(img.data[p] - gl[0]) < 3 && Math.abs(img.data[p + 1] - gl[1]) < 3 && Math.abs(img.data[p + 2] - gl[2]) < 3) img.data[p + 3] = glassA;
    g.putImageData(img, x0, y0);
  }
  if (ATLAS.list.length !== atlasDrawn) { atlasDrawn = ATLAS.list.length; atlasTex.needsUpdate = true; }
}
const INK_MAT = new THREE.ShaderMaterial({ uniforms: { uNight: U.uNight }, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec3 aCol; varying vec3 vC; void main(){ vC = aCol; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); p.z -= 0.0004 * p.w; gl_Position = p; }',
  fragmentShader: 'uniform float uNight; varying vec3 vC; void main(){ vec3 c = vC; float k = uNight; c = vec3(c.r*(1.-.5*k)+.047*k, c.g*(1.-.52*k)+.063*k, c.b*(1.-.4*k)+.157*k); gl_FragColor = vec4(c, 1.); }' });
const GLASS_MAT = new THREE.ShaderMaterial({ uniforms: { uNight: U.uNight }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'attribute vec4 aCol; varying vec4 vC; void main(){ vC = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform float uNight; varying vec4 vC; void main(){ vec3 c = vC.rgb; float k = uNight; c = vec3(c.r*(1.-.5*k)+.047*k, c.g*(1.-.52*k)+.063*k, c.b*(1.-.4*k)+.157*k); gl_FragColor = vec4(c, vC.a); }' });
const WORLD = new THREE.Scene(), SOLIDS = [];
let triangles = 0;
// whatever is in the collector becomes meshes in the world, then the collector is emptied
function flush(parent = WORLD) {
  drawAtlas();
  const F = (a, n) => new THREE.Float32BufferAttribute(a, n);
  const solid = (G, wall) => { if (!G.p.length) return; const g = new THREE.BufferGeometry(), n = G.p.length / 3;
    g.setAttribute('position', F(G.p, 3)); g.setAttribute('normal', F(G.n, 3)); g.setAttribute('aCol', F(G.c, 3));
    g.setAttribute('aLit', wall ? F(new Float32Array(n), 1) : F(G.lit, 1));
    g.setAttribute('aTile', wall ? F(G.tile, 1) : F(new Float32Array(n).fill(-1), 1)); g.setAttribute('aUv', wall ? F(G.uv, 2) : F(new Float32Array(n * 2), 2));
    const m = new THREE.Mesh(g, MAT); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; parent.add(m); SOLIDS.push(m); triangles += n / 3; };
  solid(GEO.flat, false); solid(GEO.wall, true);
  if (GEO.ink.p.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', F(GEO.ink.p, 3)); g.setAttribute('aCol', F(GEO.ink.c, 3)); const l = new THREE.LineSegments(g, INK_MAT); l.frustumCulled = false; parent.add(l); }
  if (GEO.glass.p.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', F(GEO.glass.p, 3)); g.setAttribute('aCol', F(GEO.glass.c, 4)); const m = new THREE.Mesh(g, GLASS_MAT); m.frustumCulled = false; m.renderOrder = 2; parent.add(m); }
  geoReset();
  shadowsDirty = true;
}

/* ---------------- static batching: the buildings drawn as a few big meshes ----------------
   Every hand-built part is its own group of meshes (so it can be picked, hidden or moved), several hundred in all, and
   a draw call each was too much for a laptop's built-in graphics. Once built, the meshes of the parts that show are
   copied, placed where they stand, into one mesh per material and drawn so; the parts themselves move to layer 1:
   not drawn (nor in the shadows), still found by the ray that picks them. When what shows changes (a building opened,
   the trees of a new season) the batch is made again; the town's buildings that come in later are added as a new
   batch of their own. The development page moves parts by hand, so it draws them one by one as before. */
const BATCH_ON = window.parent === window, BATCHED = [];   // BATCHED: { key, mesh }
// a part's batch: the buildings that open (their walls hide, their rooms show; landmarks/18-shops.js, 20-rooms.js) each
// have their own, so opening one makes only those again; everything else shares the static ones
function batchKey(o) {
  for (let q = o; q; q = q.parent) if (q.userData.part) {
    const P = PARTS.get(q.userData.part); if (!P) return 'static';
    if (P.interior) return 'hall:' + P.interior;
    const base = P.name.replace(/ w\d+$/, '');
    return SHOP_LIST.some(s => s.building === base) ? 'hall:' + base : 'static';
  }
  return 'static';
}
// scope: 'all' (everything again), 'new' (only what is not batched yet, as batches of their own), 'halls' (the buildings
// that open)
function rebatch(scope) {
  if (!BATCH_ON) return;
  const drop = scope === 'all' ? () => true : scope === 'halls' ? k => k.startsWith('hall:') : () => false;
  for (let i = BATCHED.length - 1; i >= 0; i--) if (drop(BATCHED[i].key)) { WORLD.remove(BATCHED[i].mesh); BATCHED[i].mesh.geometry.dispose(); BATCHED.splice(i, 1); }
  WORLD.updateMatrixWorld(true);
  const B = new Map(), seen = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }, tag = scope === 'new' ? '#' + performance.now() : '';
  WORLD.traverse(o => {
    if (o.userData.batch || !(o.isMesh || o.isLineSegments) || !(o.material === MAT || o.material === INK_MAT || o.material === GLASS_MAT)) return;
    const key = batchKey(o);
    if (scope === 'new' ? o.userData.batched : !drop(key)) return;
    if (!seen(o)) { o.layers.set(0); o.userData.batched = false; return; }   // hidden: drawn by itself if it is shown again
    const k = key + tag, b = B.get(k) || new Map(); B.set(k, b);
    if (!b.has(o.material)) b.set(o.material, []); b.get(o.material).push(o);
  });
  for (const [key, mats] of B) for (const [mat, objs] of mats) {
    const names = Object.keys(objs[0].geometry.attributes), parts = objs.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld));
    const g = new THREE.BufferGeometry();
    for (const a of names) {
      const arr = new Float32Array(parts.reduce((s, q) => s + q.attributes[a].array.length, 0)); let k = 0;
      for (const q of parts) { arr.set(q.attributes[a].array, k); k += q.attributes[a].array.length; }
      g.setAttribute(a, new THREE.Float32BufferAttribute(arr, parts[0].attributes[a].itemSize));
    }
    for (const q of parts) q.dispose();
    const m = mat === INK_MAT ? new THREE.LineSegments(g, mat) : new THREE.Mesh(g, mat);
    m.frustumCulled = false; m.userData.batch = true;
    if (mat === MAT) { m.castShadow = true; m.receiveShadow = true; } if (mat === GLASS_MAT) m.renderOrder = 2;
    WORLD.add(m); BATCHED.push({ key, mesh: m });
    for (const o of objs) { o.layers.set(1); o.userData.batched = true; }
  }
  shadowsDirty = true;
}

/* ---------------- the sun, its shadows on the ground of the plot ---------------- */
const sunLight = new THREE.DirectionalLight(0xffffff, 1); sunLight.castShadow = true;
sunLight.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096);
Object.assign(sunLight.shadow.camera, { left: -HALF * 1.15, right: HALF * 1.15, top: HALF * 1.15, bottom: -HALF * 1.15, near: 1, far: 3000 });
sunLight.shadow.bias = -0.0004; sunLight.shadow.normalBias = .3;
WORLD.add(sunLight, sunLight.target);
// the map's ground is not three.js: a see-through plane takes the shadows. The plane and the sun's shadow camera follow the
// view (placeShadows), so the buildings drawn from the tiles outside the plot cast shadows too, wherever the map is moved.
const shadowGround = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: 0x3e3458, opacity: .3, depthWrite: false }));
shadowGround.position.z = .05; shadowGround.receiveShadow = true; shadowGround.frustumCulled = false; WORLD.add(shadowGround);
let shadowsDirty = true, sunDir = [0, 0, 1];
function placeShadows() {
  // called once the map exists (style.load, then each moveend)
  // the area the shadow map covers: about the ground in view (more when tilted, as the far ground shows), 150-1400 m across
  const c = toPlot(map.getCenter().toArray()), r = map.getCanvas().getBoundingClientRect();
  const mpp = 40075016.686 * Math.cos(META.lat * Math.PI / 180) / (512 * 2 ** map.getZoom());
  const need = Math.max(150, Math.min(1400, Math.max(r.width, r.height) * mpp * (.75 + map.getPitch() / 60)));
  // the shadow map comes in a few sizes (150 m to 1.4 km half-width): close up a small sharp one, far out a big soft one
  // (one fixed 1.8 km map made close shadows blurred blobs). It is kept while it still covers the view and is not much
  // too big for it, so turning and small moves never redraw it; only zooming past a size or moving off it does
  const cam = sunLight.shadow.camera, cur = cam.right, tg = sunLight.target.position;
  // with room to spare both ways, so a size is not left for the next one and back again a moment later (it flipped
  // 600 m, 300 m, 600 m on two frames in a row: a blink)
  if (cur >= need * .95 && cur <= need * 3.5 && Math.hypot(c[0] - tg.x, c[1] - tg.y) < cur - need * .9) return;
  const half = [150, 300, 600, 1000, 1400].find(t => t >= need * 1.3) || 1400, g = half / 8, cx = Math.round(c[0] / g) * g, cy = Math.round(c[1] / g) * g;
  {
    Object.assign(cam, { left: -half, right: half, top: half, bottom: -half }); cam.updateProjectionMatrix();
    sunLight.target.position.set(cx, cy, 0); sunLight.target.updateMatrixWorld();
    sunLight.position.set(cx + sunDir[0] * 1000, cy + sunDir[1] * 1000, sunDir[2] * 1000);
    shadowGround.position.set(cx, cy, .05); shadowGround.scale.set(half * 3, half * 3, 1);
    shadowsDirty = true;
  }
}

/* ---------------- glows, people and cars, rain ---------------- */
let glowMesh = null;
function buildGlows() {
  if (glowMesh) { WORLD.remove(glowMesh); glowMesh.geometry.dispose(); }
  const n = GLOWS.length; if (!n) return;
  const mat = new THREE.ShaderMaterial({ uniforms: { uNight: U.uNight }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uNight; varying vec2 vP; void main(){ float d = length(vP); gl_FragColor = vec4(vec3(1., .81, .48) * (1. - smoothstep(.2, 1., d)) * .55 * uNight, 1.); }' });
  glowMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24), mat, n); const m = new THREE.Matrix4();
  GLOWS.forEach((g, i) => { m.makeScale(g.r, g.r, 1); m.setPosition(g.x, g.y, g.z + .15); glowMesh.setMatrixAt(i, m); });
  glowMesh.frustumCulled = false; glowMesh.renderOrder = 3; WORLD.add(glowMesh);
}
function mergeGeos(gs) { const out = new THREE.BufferGeometry();
  for (const n of Object.keys(gs[0].attributes)) { const arrs = gs.map(g => (g.index ? g.toNonIndexed() : g).attributes[n].array); const f = new Float32Array(arrs.reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of arrs) { f.set(a, o); o += a.length; } out.setAttribute(n, new THREE.BufferAttribute(f, gs[0].attributes[n].itemSize)); }
  return out; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Vp = new THREE.Vector3(), Vs = new THREE.Vector3(1, 1, 1), Zax = new THREE.Vector3(0, 0, 1), HID = new THREE.Vector3(0, 0, 0);
/* ---------------- people and vehicles, run like a model railway ----------------
   The roads and paths are the track: a graph built from the scene's routes (every vertex a node, joined where routes
   meet). Every person, car and bus is always somewhere on it, with its own speed and its next stop: it goes there the
   shortest way, waits, and sets off for the stop after. Nothing appears or vanishes.
   Two kinds of timetable: fixed (a list of stops, round and round: 紅28 between its bay in 校車停車場 and the far end of
   the road) and random (a car: a free stall in a car park or a road's end; a person: somewhere nearby on the paths).
   Cars keep to car roads and use campus lanes only to reach a stall (a lane costs three times its length). A car park
   moved on the development page is not followed (its stalls stay where they were built). */
const AGENTS = [];
let peds = null, heads = null, cars = null, umbs = null, buses = null;
function at(p, s) { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= L || i === p.length - 2) { const t = L ? Math.min(1, s / L) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; } s -= L; } return [p[0][0], p[0][1], 0]; }
// the track: kinds { routeKind: cost per metre }
// on the campus or within 30 m of its edge: where the NPCs go (the user: none off the campus for now)
function nearCampus(p) {
  if (inPoly(p, CAMPUS)) return true;
  for (let i = 0; i < CAMPUS.length; i++) { const a = CAMPUS[i], b = CAMPUS[(i + 1) % CAMPUS.length], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); if (Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t) < 30) return true; }
  return false;
}
function trackGraph(kinds, extra = []) {
  const G = { nodes: [], adj: [], comp: [], car: [] }, key = new Map();
  const id = p => { const k = Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); let i = key.get(k); if (i == null) { i = G.nodes.length; key.set(k, i); G.nodes.push([p[0], p[1]]); G.adj.push([]); G.car.push(false); } return i; };
  for (const r of (SCENE.routes || []).concat(extra)) { const w = kinds[r.kind]; if (!w || !r.p || r.p.length < 2) continue;
    for (let i = 0; i < r.p.length - 1; i++) { if (!nearCampus(r.p[i]) || !nearCampus(r.p[i + 1])) continue; const a = id(r.p[i]), b = id(r.p[i + 1]); if (a === b) continue;
      const L = Math.hypot(G.nodes[a][0] - G.nodes[b][0], G.nodes[a][1] - G.nodes[b][1]); G.adj[a].push([b, L * w]); G.adj[b].push([a, L * w]);
      if (r.kind === 'car' || r.kind === 'road') G.car[a] = G.car[b] = true; } }
  G.deg0 = G.adj.map(e => e.length);
  // the scene's routes meet mid-segment rather than at shared points: join them where segments cross, and where a route
  // ends within 3 m of another (a 10 m grid keeps the search short)
  const segs = []; G.adj.forEach((e, u) => { for (const [v, w] of e) if (u < v) segs.push([u, v, w / (Math.hypot(G.nodes[u][0] - G.nodes[v][0], G.nodes[u][1] - G.nodes[v][1]) || 1)]); });
  const cell = new Map(), C = 10, put = (k, i) => { if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); };
  segs.forEach(([u, v], i) => { const a = G.nodes[u], b = G.nodes[v];
    for (let x = Math.floor(Math.min(a[0], b[0]) / C); x <= Math.floor(Math.max(a[0], b[0]) / C); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / C); y <= Math.floor(Math.max(a[1], b[1]) / C); y++) put(x + ',' + y, i); });
  const link = (q, ends, carSeg) => { const i = G.nodes.length; G.nodes.push(q); G.adj.push([]); G.car.push(carSeg);
    for (const [n, k] of ends) { const L = Math.hypot(q[0] - G.nodes[n][0], q[1] - G.nodes[n][1]) * k; G.adj[i].push([n, L]); G.adj[n].push([i, L]); } return i; };
  const done = new Set();
  for (const list of cell.values()) for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
    const i = list[x], j = list[y], kk = i < j ? i + ':' + j : j + ':' + i; if (done.has(kk)) continue; done.add(kk);
    const [u1, v1, k1] = segs[i], [u2, v2, k2] = segs[j]; if (u1 === u2 || u1 === v2 || v1 === u2 || v1 === v2) continue;
    const p = G.nodes[u1], r = [G.nodes[v1][0] - p[0], G.nodes[v1][1] - p[1]], q = G.nodes[u2], sv = [G.nodes[v2][0] - q[0], G.nodes[v2][1] - q[1]];
    const den = r[0] * sv[1] - r[1] * sv[0]; if (Math.abs(den) < 1e-9) continue;
    const t = ((q[0] - p[0]) * sv[1] - (q[1] - p[1]) * sv[0]) / den, w = ((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]) / den;
    if (t <= 0 || t >= 1 || w <= 0 || w >= 1) continue;
    link([p[0] + r[0] * t, p[1] + r[1] * t], [[u1, k1], [v1, k1], [u2, k2], [v2, k2]], G.car[u1] && G.car[v1]);
  }
  G.adj.forEach((e, u) => { if (e.length !== 1 || u >= segs.length * 2 + 1e9) return; const a = G.nodes[u];   // a route's loose end: on to the nearest segment
    let best = null; const list = cell.get(Math.floor(a[0] / C) + ',' + Math.floor(a[1] / C)) || [];
    for (const i of list) { const [s1, s2, k] = segs[i]; if (s1 === u || s2 === u) continue; const p = G.nodes[s1], b = G.nodes[s2], dx = b[0] - p[0], dy = b[1] - p[1], L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((a[0] - p[0]) * dx + (a[1] - p[1]) * dy) / L2)), c = [p[0] + dx * t, p[1] + dy * t], d = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (d < 3 && (!best || d < best.d)) best = { c, d, s1, s2, k }; }
    if (best) link(best.c, [[best.s1, best.k], [best.s2, best.k], [u, 1]], false);
  });
  const size = [];
  for (let s = 0; s < G.nodes.length; s++) if (G.comp[s] == null) { const st = [s], c = size.length; G.comp[s] = c; let n = 0;
    while (st.length) { const u = st.pop(); n++; for (const [v] of G.adj[u]) if (G.comp[v] == null) { G.comp[v] = c; st.push(v); } } size.push(n); }
  G.main = size.length ? size.indexOf(Math.max(...size)) : -1;
  G.list = G.nodes.map((_, i) => i).filter(i => G.comp[i] === G.main);
  return G;
}
function nearestNode(G, p, maxD = Infinity, carOnly = false) {
  let best = -1, bd = maxD;
  for (const i of G.list) { if (carOnly && !G.car[i]) continue; const q = G.nodes[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = i; } }
  return best;
}
function spur(G, from, pts) {   // a short private track from node `from` through pts; returns its last node
  let prev = from;
  for (const p of pts) { const i = G.nodes.length; G.nodes.push([p[0], p[1]]); G.adj.push([]); G.car.push(false); G.comp.push(G.main);
    const L = Math.hypot(p[0] - G.nodes[prev][0], p[1] - G.nodes[prev][1]); G.adj[prev].push([i, L]); G.adj[i].push([prev, L]); prev = i; }
  return prev;
}
function shortest(G, s, t) {
  if (s === t) return [s];
  const n = G.nodes.length, d = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), h = [];
  const push = x => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
    if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
  d[s] = 0; push([0, s]);
  while (h.length) { const [du, u] = pop(); if (u === t) break; if (du > d[u]) continue;
    for (const [v, w] of G.adj[u]) { const nd = du + w; if (nd < d[v]) { d[v] = nd; prev[v] = u; push([nd, v]); } } }
  if (prev[t] < 0) return null;
  const path = [t]; while (path[path.length - 1] !== s) path.push(prev[path[path.length - 1]]);
  return path.reverse();
}
function applyNpc(a, cfg) {
  if (!cfg) return;
  if (cfg.v) a.v = +cfg.v;
  a.line = null; a.loop = null;
  if (cfg.mode === 'loop' && cfg.loop && cfg.loop.length > 1) {   // a loop: start = end, stops and legs in reverse marked
    const P = cfg.loop, seg = P.map((p, k) => { const q = P[(k + 1) % P.length]; return Math.hypot(q.x - p.x, q.y - p.y); });
    a.loop = { pts: P, seg, k: 0, f: 0, wait: P[0].dwell || 0, enter: a.x != null ? [a.x, a.y] : null }; a.stops = null; a.path = null; a.stall = null;
    return;
  }
  if (cfg.mode === 'draw' && cfg.line && cfg.line.length > 1) {   // a hand-drawn route: followed exactly, off the roads too, back and forth
    const L = cfg.line, seg = L.slice(1).map((q, k) => Math.hypot(q[0] - L[k][0], q[1] - L[k][1]));
    a.line = { pts: L, seg, len: seg.reduce((x, y) => x + y, 0), d: 0, dir: 1, wait: 0, enter: a.x != null ? [a.x, a.y] : null }; a.stops = null; a.path = null; a.stall = null;
    return;
  }
  if (cfg.mode === 'fixed' && cfg.stops && cfg.stops.length) { a.stops = cfg.stops.map(([x, y, d]) => ({ node: nearestNode(a.G, [x, y]), dwell: d ?? 10 })); a.si = 0; a.stall = null; }
  else if (cfg.mode === 'random') a.stops = null;
}
function npcAt(g) { let best = null, bd = Infinity; for (const a of AGENTS) { if (a.x == null) continue; const d = Math.hypot(a.x - g[0], a.y - g[1]), r = a.kind === 'bus' ? 7 : a.kind === 'car' ? 4 : 2.5; if (d < r && d < bd) { bd = d; best = a; } } return best; }
function npcInfo(a) { return { id: a.id, tag: a.tag, kind: a.kind, at: a.x != null ? [+a.x.toFixed(1), +a.y.toFixed(1)] : null, v: +a.v.toFixed(1), mode: a.loop ? 'loop' : a.line ? 'draw' : a.stops ? 'fixed' : 'random', line: a.line ? a.line.pts : null, loop: a.loop ? a.loop.pts : null, stops: a.stops ? a.stops.map(s => [+a.G.nodes[s.node][0].toFixed(1), +a.G.nodes[s.node][1].toFixed(1), s.dwell]) : [] }; }
function buildMovers() {
  const rnd = (i, k) => (hashStr(i + ':' + k) % 10000) / 10000;
  const P = CITY.people || {}, V = CITY.vehicles || {}, nPed = 10, nCar = 10;   // few, each one an NPC to steer
  // the tracks: cars on roads (campus lanes only as a way in), people on paths
  const CG = trackGraph({ car: 1, road: 1 }, typeof CAR_ROADS !== 'undefined' ? CAR_ROADS : []), PG = trackGraph({ ped: 1, bike: 1 });   // cars on roads only (the user: none on the footpaths)
  const ends = CG.list.filter(i => CG.car[i] && CG.deg0[i] === 1);   // a road's ends (before the joins): where a car turns round, "leaving town"
  const stalls = [];
  for (const sp of typeof PARK_SPOTS !== 'undefined' ? PARK_SPOTS : []) {
    const k = nearestNode(CG, sp.p, 30); if (k < 0) continue;   // a stall no road comes near is left out
    const back = sp.bus ? 9 : 5, entry = [sp.p[0] - sp.dir[0] * back, sp.p[1] - sp.dir[1] * back];
    stalls.push({ ...sp, node: spur(CG, k, [entry, sp.p]), taken: false });
  }
  const carStalls = stalls.filter(s => !s.bus), red28 = stalls.find(s => s.bus === 'red28'), shuttleBay = stalls.find(s => s.bus === 'shuttle');
  const mk = (kind, G, node, o) => { const a = { kind, G, node, path: null, seg: 0, f: 0, wait: 0, ...o }; AGENTS.push(a); return a; };
  // people: anywhere on the paths, each walking to a spot nearby, then the next
  if (PG.list.length) for (let i = 0; i < nPed; i++) mk('ped', PG, PG.list[Math.floor(rnd(i, 1) * PG.list.length)], { id: 'ped' + i, v: 1 + rnd(i, 3) * .5, off: (rnd(i, 5) - .5) * 1.6,
    wait: rnd(i, 6) * 20, col: pickOf(P.clothes || ['#3d4a5e'], 'p' + i), umb: pickOf(P.umbrellas || ['#2f3540'], 'u' + i), i });
  // cars: some start parked in a stall, the rest somewhere on the roads
  const roadNodes = CG.list.filter(i => CG.car[i]);
  for (let i = 0; i < nCar && roadNodes.length; i++) {
    const st = i % 2 === 0 ? carStalls.filter(s => !s.taken)[Math.floor(rnd(i, 4) * carStalls.filter(s => !s.taken).length)] : null; if (st) st.taken = true;   // half start parked, in stalls all over
    const taxi = V.taxi && rnd(i, 7) < (V.taxi.share || 0);
    mk('car', CG, st ? st.node : roadNodes[Math.floor(rnd(i, 8) * roadNodes.length)], { id: 'car' + i, v: 6 + rnd(i, 9) * 4, stall: st, wait: st ? 20 + rnd(i, 2) * 120 : rnd(i, 3) * 8,
      col: taxi ? V.taxi.colours[0] : CAR_PALETTE[i % CAR_PALETTE.length], i });
  }
  // 紅28: a fixed timetable, its bay (150 s to load) and the far end of the road (20 s), round and round
  if (red28 && ends.length) { const near = ends.filter(e => Math.hypot(CG.nodes[e][0] - red28.p[0], CG.nodes[e][1] - red28.p[1]) < 400), pool = near.length ? near : ends;   // a road end near by, as if leaving for town
    const far = pool.reduce((m, e) => Math.hypot(CG.nodes[e][0] - red28.p[0], CG.nodes[e][1] - red28.p[1]) < Math.hypot(CG.nodes[m][0] - red28.p[0], CG.nodes[m][1] - red28.p[1]) ? e : m);
    mk('bus', CG, red28.node, { id: 'red28', livery: 'red28', v: 5, stops: [{ node: far, dwell: 20 }, { node: red28.node, dwell: 150, stall: red28 }], si: 0, stall: red28, wait: 60, col: '#f4f4f0' }); red28.taken = true; }
  // the school shuttle: parked in its bay most of the time, now and then a round of the campus roads
  if (shuttleBay && roadNodes.length) { shuttleBay.taken = true;
    const far = roadNodes.reduce((m, e) => Math.hypot(CG.nodes[e][0] - shuttleBay.p[0], CG.nodes[e][1] - shuttleBay.p[1]) > Math.hypot(CG.nodes[m][0] - shuttleBay.p[0], CG.nodes[m][1] - shuttleBay.p[1]) ? e : m);
    mk('bus', CG, shuttleBay.node, { id: 'shuttle', livery: 'shuttle', v: 5, stops: [{ node: far, dwell: 30 }, { node: shuttleBay.node, dwell: 600, stall: shuttleBay }], si: 0, stall: shuttleBay, wait: 300, col: '#ffffff' }); }
  // 紅27 and 756 (指南客運, photos the user supplied): both stop at 淡江大學站 on 大忠街 (DZ_STOP, 10-transport.js); each
  // waits there, then drives off by the road end nearest its own route (BUS_ROUTES) as if leaving for town, and comes back
  const dz = typeof DZ_STOP !== 'undefined' ? nearestNode(CG, DZ_STOP, 60, true) : -1;
  if (dz >= 0 && ends.length) for (const [id, ref, wait] of [['red27', '紅27', 30], ['b756', '756', 90]]) {
    const R = (typeof BUS_ROUTES !== 'undefined' ? BUS_ROUTES : []).filter(r => r.ref === ref).flatMap(r => r.line.map(toPlot)), here = CG.nodes[dz];
    const far = ends.filter(e => Math.hypot(CG.nodes[e][0] - here[0], CG.nodes[e][1] - here[1]) > 120);
    const pool = far.length ? far : ends, dR = e => R.length ? Math.min(...R.map(q => Math.hypot(q[0] - CG.nodes[e][0], q[1] - CG.nodes[e][1]))) : Math.hypot(CG.nodes[e][0] - here[0], CG.nodes[e][1] - here[1]);
    const out = pool.reduce((m, e) => dR(e) < dR(m) ? e : m);
    mk('bus', CG, dz, { id, livery: 'zhinan', v: 5, stops: [{ node: out, dwell: 20 }, { node: dz, dwell: 60 }], si: 0, wait, col: '#ffffff' });
  }
  // each one's tag for the 2D view: p1… people, c1… cars, b1 紅28, b2 the shuttle, b3 紅27, b4 756
  const BTAG = { red28: 'b1', shuttle: 'b2', red27: 'b3', b756: 'b4' };
  let np = 0, nc2 = 0; for (const a of AGENTS) a.tag = a.kind === 'ped' ? 'p' + (++np) : a.kind === 'car' ? 'c' + (++nc2) : BTAG[a.id] || 'b';
  // an NPC's own timetable, set on the development page (work/places.json npcs: { <id>: { mode: 'fixed' | 'random', v,
  // stops: [[x, y, dwell]] } }): fixed goes round its stops; random picks its own
  for (const a of AGENTS) applyNpc(a, (EDITS.npcs || {})[a.id]);
  // where each goes next
  for (const a of AGENTS) a.next = () => {
    if (a.stops) { const s = a.stops[a.si]; a.si = (a.si + 1) % a.stops.length; return s; }
    if (a.kind === 'ped') { const here = a.G.nodes[a.node]; for (let t = 0; t < 12; t++) { const j = a.G.list[Math.floor(Math.random() * a.G.list.length)], q = a.G.nodes[j];
      if (Math.hypot(q[0] - here[0], q[1] - here[1]) < 160) return { node: j, dwell: 2 + Math.random() * 25 }; } return { node: a.node, dwell: 5 }; }
    const free = carStalls.filter(s => !s.taken);
    if (free.length && Math.random() < .35) { const s = free[Math.floor(Math.random() * free.length)]; s.taken = true; return { node: s.node, dwell: 40 + Math.random() * 140, stall: s }; }
    const here = a.G.nodes[a.node];   // else a drive somewhere on the roads: a road's end now and then, or any road point well away
    if (ends.length && Math.random() < .3) return { node: ends[Math.floor(Math.random() * ends.length)], dwell: 2 + Math.random() * 6 };
    for (let t = 0; t < 12; t++) { const j = roadNodes[Math.floor(Math.random() * roadNodes.length)], q = a.G.nodes[j]; if (Math.hypot(q[0] - here[0], q[1] - here[1]) > 120) return { node: j, dwell: Math.random() * 3 }; }
    return { node: roadNodes[Math.floor(Math.random() * roadNodes.length)], dwell: 2 };
  };
  // the meshes
  const withAttrs = (g, col = [1, 1, 1]) => { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let k = 0; k < n; k++) c.set(col, k * 3);
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aLit', new THREE.Float32BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aTile', new THREE.Float32BufferAttribute(new Float32Array(n).fill(-1), 1)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); return g; };
  const nP = AGENTS.filter(a => a.kind === 'ped').length, nC = AGENTS.filter(a => a.kind === 'car').length, nB = AGENTS.filter(a => a.kind === 'bus').length;
  const body = withAttrs(new THREE.CylinderGeometry(.22, .26, 1.25, 6).rotateX(Math.PI / 2).translate(0, 0, .62));
  const head = withAttrs(new THREE.IcosahedronGeometry(.15, 1).translate(0, 0, 1.42));
  const umb = withAttrs(new THREE.ConeGeometry(.6, .3, 8).rotateX(Math.PI / 2).translate(0, 0, 2.05));
  const carG = mergeGeos([withAttrs(new THREE.BoxGeometry(4.2, 1.8, 1.0).translate(0, 0, .65)), withAttrs(new THREE.BoxGeometry(2.3, 1.6, .6).translate(-.2, 0, 1.45))]);
  // 紅28 in black, grey and blue (the user): a grey body, a blue band under the black windows, a grey roof, the red sign
  // 紅28 (the user): white below and on top, a blue band under the black windows, the red sign; the shuttle's size
  const busG = mergeGeos([withAttrs(new THREE.BoxGeometry(7.5, 2.3, .8).translate(0, 0, .7), [.95, .95, .93]), withAttrs(new THREE.BoxGeometry(7.52, 2.32, .3).translate(0, 0, 1.25), [.18, .42, .75]),
    withAttrs(new THREE.BoxGeometry(7.4, 2.32, .9).translate(0, 0, 1.85), [.12, .13, .15]), withAttrs(new THREE.BoxGeometry(7.5, 2.3, .45).translate(0, 0, 2.52), [.95, .95, .93]),
    withAttrs(new THREE.BoxGeometry(.05, 2.1, .3).translate(3.78, 0, 2.1), [.85, .3, .2])]);
  peds = new THREE.InstancedMesh(body, toon(), Math.max(1, nP)); heads = new THREE.InstancedMesh(head, toon(), Math.max(1, nP)); umbs = new THREE.InstancedMesh(umb, toon(), Math.max(1, nP));
  const shuttleG = mergeGeos([withAttrs(new THREE.BoxGeometry(7.5, 2.3, 1.1).translate(0, 0, .85), [.18, .42, .75]), withAttrs(new THREE.BoxGeometry(7.4, 2.32, .9).translate(0, 0, 1.85), [.15, .17, .2]),
    withAttrs(new THREE.BoxGeometry(7.5, 2.3, .45).translate(0, 0, 2.52), [.95, .95, .93])]);   // the school shuttle: blue under white, as in the photo
  // 紅27 and 756, 指南客運 (two photos the user supplied): a white body, a red band along the top, dark windows, a navy skirt,
  // a red roof edge over the front; the same size as the others
  const zhinanG = mergeGeos([withAttrs(new THREE.BoxGeometry(7.52, 2.32, .4).translate(0, 0, .5), [.12, .2, .45]), withAttrs(new THREE.BoxGeometry(7.5, 2.3, .55).translate(0, 0, .97), [.95, .95, .93]),
    withAttrs(new THREE.BoxGeometry(7.4, 2.32, .9).translate(0, 0, 1.7), [.12, .13, .15]), withAttrs(new THREE.BoxGeometry(7.5, 2.3, .25).translate(0, 0, 2.27), [.78, .2, .18]),
    withAttrs(new THREE.BoxGeometry(7.5, 2.3, .3).translate(0, 0, 2.55), [.95, .95, .93]), withAttrs(new THREE.BoxGeometry(.05, 2.1, .3).translate(3.78, 0, 2.0), [.95, .55, .15])]);
  cars = new THREE.InstancedMesh(carG, toon(), Math.max(1, nC));
  const nL = l => Math.max(1, AGENTS.filter(a => a.livery === l).length);
  buses = { red28: new THREE.InstancedMesh(busG, toon(), nL('red28')), shuttle: new THREE.InstancedMesh(shuttleG, toon(), nL('shuttle')), zhinan: new THREE.InstancedMesh(zhinanG, toon(), nL('zhinan')) };
  for (const im of Object.values(buses)) im.count = AGENTS.filter(a => a.livery === Object.keys(buses).find(k => buses[k] === im)).length;
  let ip = 0, ic = 0; const ib = {}, c = new THREE.Color();
  for (const a of AGENTS) {
    if (a.kind === 'ped') { a.k = ip++; peds.setColorAt(a.k, c.set(a.col)); heads.setColorAt(a.k, c.set('#e9c9a6')); umbs.setColorAt(a.k, c.set(a.umb)); }
    else if (a.kind === 'car') { a.k = ic++; cars.setColorAt(a.k, c.set(a.col)); } else { a.k = (ib[a.livery] = (ib[a.livery] ?? -1) + 1); }
  }
  for (const im of [peds, heads, umbs, cars, ...Object.values(buses)]) { im.frustumCulled = false; im.receiveShadow = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; WORLD.add(im); }
}
function moveMovers(dt) {
  if (!peds) return;
  const crowd = STATE.crowd ?? 1, wet = !!STATE.wet;
  for (const a of AGENTS) {
    const G = a.G;
    if (a.frozen && a.x != null) {   // picked for a new route: it waits where it is, which is the route's start
      Q.setFromAxisAngle(Zax, a.ang || 0); Vp.set(a.x, a.y, 0); M4.compose(Vp, Q, Vs);
      if (a.kind === 'ped') { peds.setMatrixAt(a.k, M4); heads.setMatrixAt(a.k, M4); M4.compose(Vp, Q, wet ? Vs : HID); umbs.setMatrixAt(a.k, M4); }
      else (a.kind === 'car' ? cars : buses[a.livery]).setMatrixAt(a.k, M4);
      continue;
    }
    if (a.loop) {   // a loop: round and round from the start, waiting at each stop, legs marked reverse driven backwards
      const Lp = a.loop, P = Lp.pts; let x, y, ang;
      if (Lp.enter) { const t = P[0], dx = t.x - Lp.enter[0], dy = t.y - Lp.enter[1], dd = Math.hypot(dx, dy), st = a.v * dt;
        if (dd <= st) Lp.enter = null; else Lp.enter = [Lp.enter[0] + dx / dd * st, Lp.enter[1] + dy / dd * st];
        x = Lp.enter ? Lp.enter[0] : t.x; y = Lp.enter ? Lp.enter[1] : t.y; ang = Math.atan2(dy, dx); }
      else {
        if (Lp.wait > 0) Lp.wait -= dt;
        else { Lp.f += a.v * dt; while (Lp.f >= Lp.seg[Lp.k]) { Lp.f -= Lp.seg[Lp.k]; Lp.k = (Lp.k + 1) % P.length; const d = P[Lp.k].dwell || 0; if (d > 0) { Lp.wait = d; Lp.f = 0; break; } if (Lp.seg.every(v => !v)) break; } }
        const p = P[Lp.k], q = P[(Lp.k + 1) % P.length], L = Lp.seg[Lp.k] || 1, f = Math.min(1, Lp.f / L);
        x = p.x + (q.x - p.x) * f; y = p.y + (q.y - p.y) * f; ang = Math.atan2(q.y - p.y, q.x - p.x) + (q.rev ? Math.PI : 0);
        if (Lp.wait > 0) { const pr = P[(Lp.k - 1 + P.length) % P.length]; ang = Math.atan2(p.y - pr.y, p.x - pr.x) + (p.rev ? Math.PI : 0); }   // parked as it came in
      }
      a.x = x; a.y = y; a.ang = ang; if (a === npcSel && npcMark) npcMark.position.set(x, y, .15);
      Q.setFromAxisAngle(Zax, ang); Vp.set(x, y, 0); M4.compose(Vp, Q, Vs);
      if (a.kind === 'ped') { peds.setMatrixAt(a.k, M4); heads.setMatrixAt(a.k, M4); M4.compose(Vp, Q, wet ? Vs : HID); umbs.setMatrixAt(a.k, M4); }
      else (a.kind === 'car' ? cars : buses[a.livery]).setMatrixAt(a.k, M4);
      continue;
    }
    if (a.line) {   // a hand-drawn route
      const Ln = a.line; let x, y, ang;
      if (Ln.enter) {   // first, straight onto the line's start
        const t = Ln.pts[0], dx = t[0] - Ln.enter[0], dy = t[1] - Ln.enter[1], dd = Math.hypot(dx, dy), st = a.v * dt;
        if (dd <= st) Ln.enter = null; else { Ln.enter = [Ln.enter[0] + dx / dd * st, Ln.enter[1] + dy / dd * st]; }
        x = Ln.enter ? Ln.enter[0] : t[0]; y = Ln.enter ? Ln.enter[1] : t[1]; ang = Math.atan2(dy, dx);
      } else {
        if (Ln.wait > 0) Ln.wait -= dt; else { Ln.d += a.v * dt * Ln.dir; if (Ln.d >= Ln.len) { Ln.d = Ln.len; Ln.dir = -1; Ln.wait = 10; } if (Ln.d <= 0) { Ln.d = 0; Ln.dir = 1; Ln.wait = 10; } }
        let k = 0, r = Ln.d; while (k < Ln.seg.length - 1 && r > Ln.seg[k]) { r -= Ln.seg[k]; k++; }
        const p = Ln.pts[k], q = Ln.pts[k + 1], f = Ln.seg[k] ? Math.min(1, r / Ln.seg[k]) : 0;
        x = p[0] + (q[0] - p[0]) * f; y = p[1] + (q[1] - p[1]) * f; ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + (Ln.dir < 0 ? Math.PI : 0);
      }
      a.x = x; a.y = y; a.ang = ang; if (a === npcSel && npcMark) npcMark.position.set(x, y, .15);
      Q.setFromAxisAngle(Zax, ang); Vp.set(x, y, 0); M4.compose(Vp, Q, Vs);
      if (a.kind === 'ped') { peds.setMatrixAt(a.k, M4); heads.setMatrixAt(a.k, M4); M4.compose(Vp, Q, wet ? Vs : HID); umbs.setMatrixAt(a.k, M4); }
      else (a.kind === 'car' ? cars : buses[a.livery]).setMatrixAt(a.k, M4);
      continue;
    }
    // stuck (no way to its next stop, or not moving along its path): send it somewhere else on its track
    if (a.path) { a.stuckT = (a.lastF === a.f + a.seg * 1e6) ? (a.stuckT || 0) + dt : 0; a.lastF = a.f + a.seg * 1e6; if (a.stuckT > 6) { a.path = null; a.wait = 0; a.stuckT = 0; } }
    if (!a.path) {   // waiting at a stop
      a.wait -= dt;
      if (a.wait <= 0) {   // set off for the next stop
        if (a.stall && !(a.stops && a.stops[a.si] && a.stops[a.si].stall === a.stall)) { if (!a.stops) a.stall.taken = false; }
        for (let t = 0; t < 4 && !a.path; t++) { const nx = a.next(), p = shortest(G, a.node, nx.node);
          if (p && p.length > 1) { a.path = p; a.seg = 0; a.f = 0; a.dest = nx; } else if (nx.stall && !a.stops) nx.stall.taken = false; }
        if (!a.path) { a.fails = (a.fails || 0) + 1; a.wait = 2; if (a.fails > 2) { a.stops = null; a.fails = 0; } } else a.fails = 0;
        if (a.path && !a.stops) a.stall = null;
      }
    } else {
      a.f += a.v * dt;
      for (;;) {
        const u = G.nodes[a.path[a.seg]], w = G.nodes[a.path[a.seg + 1]], L = Math.hypot(w[0] - u[0], w[1] - u[1]);
        if (a.f < L) break;
        a.f -= L; a.seg++;
        if (a.seg >= a.path.length - 1) { a.node = a.path[a.path.length - 1]; a.path = null; a.wait = a.dest.dwell; a.stall = a.dest.stall || (a.stops ? null : a.stall); if (a.dest.stall) a.stall = a.dest.stall; break; }
      }
    }
    // where it is now, and which way it faces
    let x, y, ang;
    if (a.path) { const u = G.nodes[a.path[a.seg]], w = G.nodes[a.path[a.seg + 1]], L = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1, t = Math.min(1, a.f / L);
      x = u[0] + (w[0] - u[0]) * t; y = u[1] + (w[1] - u[1]) * t; ang = Math.atan2(w[1] - u[1], w[0] - u[0]); a.ang = ang;
      const off = a.kind === 'ped' ? a.off : (G.car[a.path[a.seg]] && G.car[a.path[a.seg + 1]] ? -1.8 : 0);   // cars keep to the right on the roads
      x += -Math.sin(ang) * off; y += Math.cos(ang) * off; }
    else { const q = G.nodes[a.node]; x = q[0]; y = q[1]; ang = a.stall ? Math.atan2(a.stall.dir[1], a.stall.dir[0]) : (a.ang || 0);
      if (a.kind === 'ped') { x += -Math.sin(ang) * a.off; y += Math.cos(ang) * a.off; } }
    const shown = true;   // few NPCs: everyone always out
    a.x = x; a.y = y; a.ang2 = ang;
    if (a === npcSel && npcMark) npcMark.position.set(x, y, .15);
    Q.setFromAxisAngle(Zax, ang); Vp.set(x, y, 0); M4.compose(Vp, Q, shown || a === npcSel ? Vs : HID);
    if (a.kind === 'ped') { peds.setMatrixAt(a.k, M4); heads.setMatrixAt(a.k, M4); M4.compose(Vp, Q, shown && wet ? Vs : HID); umbs.setMatrixAt(a.k, M4); }
    else (a.kind === 'car' ? cars : buses[a.livery]).setMatrixAt(a.k, M4);
  }
  for (const im of [peds, heads, umbs, cars, ...Object.values(buses)]) im.instanceMatrix.needsUpdate = true;
}
let rain = null;
function buildRain() {
  const N = phone ? 2500 : 6000, pos = new Float32Array(N * 6), seed = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x7d8fa3, transparent: true, opacity: .45, depthWrite: false })); rain.frustumCulled = false; rain.visible = false; rain.userData = { N, seed }; WORLD.add(rain);
}
function moveRain(t) {
  if (!rain || !rain.visible) return;
  const { N, seed } = rain.userData, p = rain.geometry.attributes.position.array, [cx, cy] = toPlot(map.getCenter().toArray());
  const mpp = 40075016.686 * Math.cos(META.lat * Math.PI / 180) / (512 * 2 ** map.getZoom());
  const span = Math.max(innerWidth, innerHeight) * mpp * 1.2, drizzle = STATE.wx === 'drizzle', len = drizzle ? .7 : 1.8, speed = drizzle ? 6 : 16, top = 70, n = drizzle ? Math.floor(N * .5) : N;
  for (let i = 0; i < N; i++) {
    const o = i * 6; if (i >= n) { p.fill(0, o, o + 6); continue; }
    const x = cx + (seed[i * 3] - .5) * span, y = cy + (seed[i * 3 + 1] - .5) * span, z = top - ((seed[i * 3 + 2] * top + t * speed) % top);
    p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x + .4; p[o + 4] = y + .2; p[o + 5] = z - len;
  }
  rain.geometry.attributes.position.needsUpdate = true;
}

/* ---------------- the plot: landmarks, its buildings, trees, lamps as on the 3D page ---------------- */
const want = params.get('lm') || 'all';   // ?lm=圖書館 shows only the landmarks whose name has it
const replaced = new Set(), plotIds = new Set();   // OSM ids the plot draws itself: the tiles' copies are skipped
const osmNum = id => /^[wr]\d+$/.test(id || '') ? +id.slice(1) : null;
const PICKS = [];          // what a tap can fly to: { fps: outlines in plot metres, h }
const CATALOG = [];        // what is on the campus, for the development page's list: { id, cat, name, kind, fps | at, h }
let LM_COUNT = 0, treeMeshes = [], builtSeason = null;
/* each part of a hand-built landmark is its own group of meshes, standing at its outline's middle, so the development
   page can move, turn and resize it (moves in work/places.json: { <landmark name>#<part>: { dx, dy, rot, s, sl, sw } }:
   metres, degrees, an overall scale s (height too), and stretches along the part's own long side sl and across it sw),
   and its outline (for taps, icons and the list) moves with it */
const PARTS = new Map();   // key -> { group, c, name, fp0 }
const MOVES = () => (EDITS && EDITS.moves) || {};
const scalesOf = m => { const s = m.s || 1; return [s * (m.sl || 1), s * (m.sw || 1), s]; };
function movedRing(fp, c, m, ang = 0) {
  if (!m) return fp;
  const [kl, kw] = scalesOf(m), a = (m.rot || 0) * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang), cs = Math.cos(a), sn = Math.sin(a);
  return fp.map(([x, y]) => {
    const u0 = x - c[0], v0 = y - c[1], l = (u0 * ca + v0 * sa) * kl, w = (-u0 * sa + v0 * ca) * kw;   // along / across its long side, stretched
    const u = l * ca - w * sa, v = l * sa + w * ca;
    return [c[0] + u * cs - v * sn + (m.dx || 0), c[1] + u * sn + v * cs + (m.dy || 0)];
  });
}
function drawPart(o, key, name, pre = null) {
  geoReset(); const g0 = GLOWS.length;
  if (pre) for (const k in pre) for (const a in pre[k]) GEO[k][a].push(...pre[k][a]);
  o.draw();
  const fp = o.fp && o.fp.length > 2 ? o.fp : null;
  const c = fp ? [fp.reduce((s, p) => s + p[0], 0) / fp.length, fp.reduce((s, p) => s + p[1], 0) / fp.length] : [0, 0];
  for (const G of [GEO.flat, GEO.wall, GEO.ink, GEO.glass]) for (let i = 0; i < G.p.length; i += 3) { G.p[i] -= c[0]; G.p[i + 1] -= c[1]; }
  // outer: where it stands, turned to its long side and stretched; inner: turned back, holding the meshes
  const ang = fp ? Math.atan2(obbOf(fp).ax[1], obbOf(fp).ax[0]) : 0;
  const group = new THREE.Group(), inner = new THREE.Group(); group.userData.part = key; inner.rotation.z = -ang; group.add(inner); WORLD.add(group);
  flush(inner);
  const m = MOVES()[key];
  for (let i = g0; i < GLOWS.length; i++) { const q = movedRing([[GLOWS[i].x, GLOWS[i].y]], c, m, ang)[0]; GLOWS[i].x = q[0]; GLOWS[i].y = q[1]; }
  PARTS.set(key, { group, c, name, fp0: fp, ang });
  placePart(key);
  if (fp && m) o.fp = movedRing(fp, c, m, ang);
}
function placePart(key, dragging) {   // dragging: the shadows wait for the drag to end (redrawing them every move made the view blink)
  const P = PARTS.get(key); if (!P) return;
  const m = MOVES()[key] || {};
  P.group.position.set(P.c[0] + (m.dx || 0), P.c[1] + (m.dy || 0), 0); P.group.rotation.z = (m.rot || 0) * Math.PI / 180 + P.ang;
  P.group.scale.set(...scalesOf(m));
  if (!dragging) shadowsDirty = true;
}
function buildPlot() {
  geoReset();
  const groups = new Map();
  for (const lm of LANDMARKS) {
    if (want !== 'all' && !lm.name.includes(want)) continue;
    try {
      geoReset(); const r = lm.build(), parts = [].concat(r || []).filter(o => o && typeof o.draw === 'function');
      // some landmarks draw while they are built (the aircraft): that geometry belongs to their first part
      const pre = Object.fromEntries(Object.entries(GEO).map(([k, G]) => [k, Object.fromEntries(Object.entries(G).map(([a, v]) => [a, v.slice()]))]));
      parts.forEach((o, k) => drawPart(o, lm.name + '#' + k, lm.name, k === 0 ? pre : null));
      if (lm.interior) parts.forEach((o, k) => { const P = PARTS.get(lm.name + '#' + k); if (P) { P.group.visible = false; P.interior = lm.interior; P.room = lm.room || null; } });   // inside a building: shown when it is opened
      for (const id of lm.ids || []) replaced.add(id); LM_COUNT++;
      const key = lm.name.replace(/ w\d+$/, '').replace(/ (beds|lanterns)$/, '');
      const g = groups.get(key) || { name: key, fps: [], h: 0, unlisted: !!lm.unlisted }; groups.set(key, g);   // unlisted: drawn and movable, not in the list   // name: to find its view (viewFor)
      for (const p of parts) if (p.fp && p.fp.length > 2) { g.fps.push(p.fp); g.h = Math.max(g.h, p.h || p.z1 || 0); }
    } catch (e) { console.warn('landmark', lm.name, e); }
  }
  PICKS.push(...[...groups.values()].filter(g => !g.unlisted));
  for (const [name, g] of groups) if (g.fps.length && !g.unlisted) CATALOG.push({ id: 'lm:' + name, cat: '地標', name, kind: '手工地標', fps: g.fps, h: g.h });
  for (const b of SCENE.buildings) {
    const isLm = replaced.has(b.id) || replaced.has(b.of);
    if (b.cut && !isLm) continue;      // cut at the plot's edge: the tiles' whole copy is drawn instead
    for (const id of [b.id, b.of]) { const n = osmNum(id); if (n) plotIds.add(n); }
    if (!isLm) try {
      const h = genericBuilding(b); PICKS.push({ name: b.n, fps: [b.ring], h });
      if (b.n && onCampus(b)) { const same = CATALOG.find(c => c.cat === '建築' && c.name === b.n);   // one entry per name: its parts together
        if (same) { same.fps.push(b.ring); same.h = Math.max(same.h || 0, h || 0); } else CATALOG.push({ id: 'b:' + b.id, cat: '建築', name: b.n, kind: b.type === 'yes' ? '建築' : b.type, fps: [b.ring], h }); } }
    catch (e) { console.warn('building', b.id, e); }
  }
  buildFurniture();
  for (const p of SCENE.pois || []) if (p.name && inPoly([p.x, p.y], CAMPUS)) CATALOG.push({ id: 'p:' + p.name + '@' + Math.round(p.x) + ',' + Math.round(p.y), cat: '地點', name: p.name, kind: p.kind, at: [p.x, p.y] });
  // the shops of the neighbourhoods drawn so far (AREAS with shops: true): the map's own names there give way to these
  const listed = new Set(AREA_SHOP_LIST.map(q => q.area));   // areas with a checked list of their own
  const picksOnly = typeof FOOD_PICKS_ONLY !== 'undefined' && FOOD_PICKS_ONLY;   // the areas: only the food picks (landmarks/25-food-picks.js)
  for (const q of AREA_SHOP_LIST) if (!picksOnly || FOOD_PICKS[q.name]) CATALOG.push({ id: 'g:' + q.name + '@' + Math.round(q.at[0]) + ',' + Math.round(q.at[1]), cat: '地點', name: q.name, kind: q.kind, at: q.at, area: q.area, addr: q.addr, rec: typeof FOOD_PICKS === 'object' ? FOOD_PICKS[q.name] : undefined });
  for (const p of SCENE.pois || []) { if (!p.name || /已搬遷/.test(p.name) || inPoly([p.x, p.y], CAMPUS)) continue;
    const a = shopAreaAt([p.x, p.y]); if (a && !listed.has(a.name)) CATALOG.push({ id: 'p:' + p.name + '@' + Math.round(p.x) + ',' + Math.round(p.y), cat: '地點', name: p.name, kind: p.kind, at: [p.x, p.y], area: a.name }); }
  // named things the scene and the tiles leave out (tools/build.py campus_extras, from OpenStreetMap): car and scooter
  // parks, the aircraft on show, named lawns and squares, 鐘塔. One name can cover areas far apart (D區停車場 lines several
  // roads): an entry for each bunch of areas within 40 m of one another, so each has its icon
  for (const k of typeof CAMPUS_EXTRAS !== 'undefined' ? CAMPUS_EXTRAS : []) {
    if (CATALOG.some(c => c.name === k.name)) continue;
    if (!k.rings.length) { CATALOG.push({ id: 'k:' + k.name, cat: '地點', name: k.name, kind: k.kind, at: k.at }); continue; }
    const box = r => { const xs = r.map(p => p[0]), ys = r.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    const gap = (a, b) => Math.max(0, a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);
    const left = k.rings.map(r => ({ r, b: box(r) })), bunches = [];
    while (left.length) { const g = [left.shift()];
      for (let grew = true; grew;) { grew = false; for (let i = left.length - 1; i >= 0; i--) if (g.some(q => gap(q.b, left[i].b) < 40)) { g.push(...left.splice(i, 1)); grew = true; } }
      bunches.push(g.map(q => q.r)); }
    bunches.forEach((fps, i) => CATALOG.push({ id: 'k:' + k.name + (i ? '#' + i : ''), cat: '地點', name: k.name, kind: k.kind, fps, h: 0 }));
  }
  sendCatalog(); rebuildBillboards();
  flush();
  buildGlows(); buildMovers(); buildRain();
  rebatch('all');
}
function rebuildTrees(season) {
  for (const m of treeMeshes) { WORLD.remove(m); m.geometry.dispose(); const i = SOLIDS.indexOf(m); if (i >= 0) SOLIDS.splice(i, 1); }
  const before = WORLD.children.length;
  geoReset(); buildTrees(season); flush(); builtSeason = season;
  treeMeshes = WORLD.children.slice(before);
  rebatch('all');
}

/* ---------------- the rest of the map: every building in the loaded tiles, drawn the same way ---------------- */
const done = new Set(), queue = [];
let tileBuildings = 0;
function collectTiles(src) {
  const best = new Map();
  for (const f of map.querySourceFeatures(src, { sourceLayer: 'building' })) {
    // the tiles number a building osm id × 10 + one digit
    if (f.id == null || done.has(f.id) || plotIds.has(Math.floor(f.id / 10))) continue;
    // a building on a tile edge comes in pieces, one from each tile: keep the biggest
    const g = f.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    const a = polys.reduce((s, p) => s + areaOf(p[0]), 0), cur = best.get(f.id);
    if (!cur || a > cur.a) best.set(f.id, { f, polys, a });
  }
  for (const [id, x] of best) { done.add(id); queue.push(x); }
}
function buildFeature({ f, polys }) {
  const P = f.properties || {}, h = P.render_height, min = P.render_min_height || 0;
  const known = !(h === 5 && !min);     // the tiles give 5 m when OpenStreetMap has no height: the style's levels decide, as on the 3D page
  polys.forEach((poly, k) => {
    const rings = poly.map(r => { const q = r.map(toPlot); const a = q[0], z = q[q.length - 1]; if (q.length > 1 && a[0] === z[0] && a[1] === z[1]) q.pop(); return q; }).filter(r => r.length > 2);
    if (!rings.length || areaOf(rings[0]) < 4) return;
    const b = { id: 't' + f.id + '-' + k, ring: rings[0], holes: rings.slice(1), h: known && h ? h : undefined, min, type: 'yes', obb: obbOf(rings[0]) };
    try { const wall = genericBuilding(b); PICKS.push({ fps: [b.ring], h: wall }); tileBuildings++; } catch (e) { console.warn('tile building', f.id, e); }
  });
}
let pumping = false;
function pump() {
  if (!queue.length) { pumping = false; rebuildBillboards(); rebatch('new'); return; }   // the town's buildings are in: places inside them float higher
  pumping = true; const t0 = performance.now();
  while (queue.length && performance.now() - t0 < 14) buildFeature(queue.shift());
  flush(); map.triggerRepaint();
  requestAnimationFrame(pump);
}

/* ---------------- sun, weather and time: 淡水 now ---------------- */
const CFG = LIVE_CFG;
let fixedAt = params.get('at'), fixedWx = params.get('wx');
const STATE = { wx: 'clear', crowd: 1, wet: false, level: 0, base: 'summer' };
let weather = null, temp = null, failed = false, paintedAt = null;
function sunPosition(date, lat, lon) {   // NOAA's approximate solar position: altitude and azimuth (from north, clockwise), degrees
  const rad = Math.PI / 180, d = date.getTime() / 86400000 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad, L = (280.459 + 0.98564736 * d) * rad;
  const lam = L + (1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad, eps = (23.439 - 0.00000036 * d) * rad;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)), ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24, ha = ((gmst * 15 + lon) * rad) - ra, la = lat * rad;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
  return { alt: alt / rad, az: ((az / rad) + 360) % 360 };
}
const now = () => fixedAt ? new Date(fixedAt + (/[zZ]|[+-]\d\d:?\d\d$/.test(fixedAt) ? '' : '+08:00')) : new Date();
const tz = CFG.place.timezone;
const monthOf = t => Number(new Intl.DateTimeFormat('en', { timeZone: tz, month: 'numeric' }).format(t));
const hourOf = t => Number(new Intl.DateTimeFormat('en', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(t));
const clock = t => new Intl.DateTimeFormat('zh-TW', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(t);
function applyState() {
  const t = now(), base = CFG.months[monthOf(t) - 1], { alt, az } = sunPosition(t, CFG.place.lat, CFG.place.lon);
  const level = CFG.levels.findIndex(l => alt >= l.minSun), wx = fixedWx || weather || CFG.fallback[base] || 'clear';
  Object.assign(STATE, { base, wx, level: level < 0 ? CFG.levels.length - 1 : level, alt });
  const W_ = CFG.weathers[wx] || CFG.weathers.clear, lv = CFG.levels[STATE.level];
  STATE.wet = !!(W_.set && W_.set.wet); STATE.crowd = (CFG.bases[base]?.crowd ?? 1) * (W_.crowd ?? 1) * (lv.crowd ?? 1);
  // the sun's direction in plot coordinates
  const ra = alt * Math.PI / 180, za = az * Math.PI / 180, [sx, sy] = enToPlot(Math.cos(ra) * Math.sin(za), Math.cos(ra) * Math.cos(za));
  const day = alt > 2;
  U.uNight.value = .88 * Math.max(0, Math.min(1, (4 - alt) / 12));
  U.uLitShare.value = .6 * Math.max(0, Math.min(1, (6 - alt) / 10));
  U.uShadowOn.value = day && wx !== 'rain' && wx !== 'fog' ? 1 : 0;
  shadowGround.visible = U.uShadowOn.value > .5;
  sunDir = [sx, sy, Math.max(.05, Math.sin(ra))];
  const tg = sunLight.target.position; sunLight.position.set(tg.x + sx * 1000, tg.y + sy * 1000, sunDir[2] * 1000);
  shadowsDirty = true;
  if (rain) rain.visible = wx === 'rain' || wx === 'drizzle';
  $('haze').style.opacity = wx === 'fog' ? 1 : 0;
  SEASON.night = U.uNight.value;
  // the map's colours change in 20 steps from day to night
  const key = (Math.round(U.uNight.value * 20) / 20) + '|' + STATE.wet; if (key !== paintedAt) { paintMap(Math.round(U.uNight.value * 20) / 20, STATE.wet); paintedAt = key; }
  if (builtSeason !== base) rebuildTrees(base);
  const parts = [`${clock(t)} · ${(hourOf(t) < 12 && lv.morning) || lv.label} · ${CFG.weathers[wx].label}`];
  if (temp != null && !fixedWx) parts.push(`${Math.round(temp)}°C`);
  $('wx').textContent = '淡水 ' + parts.join(' · ') + (failed && !fixedWx ? '（典型天氣）' : '');
  document.body.classList.toggle('night', U.uNight.value > .45);
  paintSky(alt, wx);
  map.triggerRepaint();
}
/* the sky above the horizon (seen when the map is tilted far): its colours follow the sun's height and the weather.
   Keys by the sun's altitude in degrees: [sky (top), horizon, fog (where the far ground meets the horizon)] */
const SKY_KEYS = [
  [12, ['#8fc0e6', '#e3edf0', '#eef0ea']],    // day
  [2, ['#93b4dc', '#f1dcc0', '#efe3d2']],     // late afternoon
  [-1, ['#7d93c8', '#f2b48c', '#e8c7b0']],    // sunset: an orange horizon
  [-6, ['#46548c', '#b88a98', '#a397b2']],    // dusk
  [-12, ['#1c2348', '#3c3f6e', '#7f7daa']],   // night (the fog meets the night ground)
];
const WX_SKY = { drizzle: ['#b4bcc4', '#d6d8d6', .45], rain: ['#a3acb6', '#c9cdce', .7], fog: ['#dcd8cd', '#e7e2d6', .8] };   // grey toward these
function paintSky(alt, wx) {
  if (!styleReady || !map.setSky) return;
  let i = SKY_KEYS.findIndex(k => alt >= k[0]); let c;
  if (i === 0) c = SKY_KEYS[0][1]; else if (i < 0) c = SKY_KEYS[SKY_KEYS.length - 1][1];
  else { const [a0, c0] = SKY_KEYS[i - 1], [a1, c1] = SKY_KEYS[i], t = (alt - a1) / (a0 - a1); c = c1.map((x, j) => mix(x, c0[j], t)); }
  const w = WX_SKY[wx];
  if (w) { const n = U.uNight.value; c = [mix(c[0], nightHex(w[0], n), w[2]), mix(c[1], nightHex(w[1], n), w[2]), mix(c[2], nightHex(w[1], n), w[2])]; }
  SKYU.uTop.value = hex3(c[0]); SKYU.uHor.value = hex3(c[1]); SKYU.uFog.value = hex3(c[2]);
  try { map.setSky({ 'sky-color': c[0], 'horizon-color': c[1], 'fog-color': c[2], 'sky-horizon-blend': .55, 'horizon-fog-blend': .6,
    'fog-ground-blend': wx === 'fog' ? .3 : .75, 'atmosphere-blend': 0 }); } catch (e) { console.warn('sky', e); }
}
async function fetchWeather() {
  if (!fixedWx) try {
    const p = CFG.place, url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=weather_code,temperature_2m&timezone=${encodeURIComponent(p.timezone)}`;
    const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status);
    const c = (await r.json()).current; weather = Object.keys(CFG.wmo).find(k => Array.isArray(CFG.wmo[k]) && CFG.wmo[k].includes(c.weather_code)) || 'clear'; temp = c.temperature_2m; failed = false;
  } catch (e) { failed = true; }
  applyState();
}

// the development page (dev/, a parent frame) sets the time and the weather live, without reloading:
// { type: 'tku-dev-env', manual: true, at: '2026-11-27T18:30', wx: 'rain' }; manual: false goes back to now and the live weather
// the list of what is on the campus goes to the development page; it sends back { type: 'tku-dev-fly', id } to go there
// everything the map's own tiles name inside the campus (shops and places, road and path names, parks, water, place names),
// added to the list as 地圖標示 with the tiles' class, so it can be sorted later; names the list already has are left out
const TILE_LAYERS = { poi: 'poi', transportation_name: 'road', park: 'park', water_name: 'water', place: 'place', aerodrome_label: 'poi', mountain_peak: 'place' };
const tileSeen = new Set();
function collectTileNames(src) {
  const have = new Set(CATALOG.map(c => c.name)); let added = 0;
  for (const [sl, group] of Object.entries(TILE_LAYERS)) {
    let fs; try { fs = map.querySourceFeatures(src, { sourceLayer: sl }); } catch (_) { continue; }
    for (const f of fs) {
      const P = f.properties || {}, name = P.name || P['name:nonlatin'] || P['name:latin'] || P.name_en; if (!name) continue;   // name first: name:nonlatin drops the B of B區停車場
      if (/^(B?\d+F?|\d+F)$/i.test(name.trim())) continue;   // floor names on corridors and stairs inside buildings (1F, 2F, B1)
      const g = f.geometry, pts = g.type === 'Point' ? [g.coordinates] : g.type === 'MultiPoint' ? g.coordinates : g.type === 'LineString' ? g.coordinates
        : g.type === 'MultiLineString' ? g.coordinates.flat() : g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates.flat(2) : [];
      if (!pts.length) continue;
      // a point: where it is; a line or an area: its vertex nearest the middle of its vertices
      const plot = pts.map(toPlot), m = plot.reduce((a, q) => [a[0] + q[0] / plot.length, a[1] + q[1] / plot.length], [0, 0]);
      const at = plot.reduce((b, q) => Math.hypot(q[0] - m[0], q[1] - m[1]) < Math.hypot(b[0] - m[0], b[1] - m[1]) ? q : b, plot[0]);
      if (!inPoly(at, CAMPUS)) continue;
      const kind = [sl, P.class, P.subclass].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join('/'), key = name + '|' + kind;
      if (tileSeen.has(key)) continue; tileSeen.add(key);
      if (have.has(name)) continue;   // already in the list (a landmark, a named building or a scene place)
      CATALOG.push({ id: 'm:' + key, cat: '地圖標示', name, kind, at, group }); added++;
    }
  }
  if (added) { sendCatalog(); rebuildBillboards(); }
}
function sendCatalog() {
  if (window.parent === window || !CATALOG.length) return;
  // icon: the 2D pictogram (its kind sorts the list); tiles: whether the map's own tiles name it too (else it is this
  // project's own: a hand-built landmark or a place from the scene's OpenStreetMap data)
  const norm = n => String(n).replace(/[（(].*?[）)]/g, '').replace(/\s|i(?=郵箱)/g, '');
  const tileNames = CATALOG.filter(c => c.cat === '地圖標示').map(c => norm(c.name)).filter(n => n.length > 1);
  const inTiles = it => it.cat === '地圖標示' || tileNames.some(n => n === norm(it.name));
  // place: as shown (placeOf: name, icon, cat, hidden, after the edits); at: its spot (plot metres), to find repeats
  const spot = it => it.at || (() => { const p = it.fps.flat(); return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; })();
  window.parent.postMessage({ type: 'tku-dev-catalog', categories: EDITS.categories, auto: CAT_OF_ICON,
    icons: Object.fromEntries(Object.keys(ICONS).map(k => [k, { zh: ICONS[k].zh, svg: iconSvg(k) }])),
    items: CATALOG.map(it => ({ id: it.id, cat: it.cat, name: it.name, kind: it.kind, group: it.group, tiles: inTiles(it),
      at: spot(it).map(v => Math.round(v)), place: placeOf(it) })) }, '*');
}
addEventListener('message', e => {
  const d = e.data; if (window.parent === window || e.source !== window.parent || !d) return;
  if (d.type === 'tku-dev-catalog?') { sendCatalog(); return; }
  if (d.type === 'tku-dev-bus') { showBusRoutes(d.refs); return; }
  if (d.type === 'tku-dev-roadmode') { roadMode = !!d.on; if (!roadMode) { roadCur = null; roadShow(); } return; }
  if (d.type === 'tku-dev-road-run') { if (roadCur) { roadCur.run = d.i || 0; roadShow(); } return; }
  if (d.type === 'tku-dev-roads') { EDITS.roads = d.roads || {}; drawRoadEdits(); return; }
  if (d.type === 'tku-dev-view-get') { const c = toPlot(map.getCenter().toArray());
    window.parent.postMessage({ type: 'tku-dev-view', c: [+c[0].toFixed(1), +c[1].toFixed(1)], z: +map.getZoom().toFixed(2), b: +map.getBearing().toFixed(1), p: +map.getPitch().toFixed(1) }, '*'); return; }
  if (d.type === 'tku-dev-npcmode') { npcMode = !!d.on; bbLayer.classList.toggle('pass', npcMode); /* 2D icons let taps through to the route */ if (!npcMode) { npcSelect(null); npcPendShow(); } return; }
  if (d.type === 'tku-dev-npc-point') { npcPoint = !!d.on; if (npcSel) npcSel.frozen = npcPoint; return; }
  if (d.type === 'tku-dev-npc-preview') { npcPendClosed = !!d.closed; npcPendShow(d.pts || []); return; }
  if (d.type === 'tku-dev-npc') { const a = AGENTS.find(q => q.id === d.id); if (!a) return;   // a timetable from the page
    if (d.mode === 'random') { a.stops = null; a.line = null; a.loop = null; } a.frozen = false; applyNpc(a, d); window.parent.postMessage({ type: 'tku-dev-npc-picked', ...npcInfo(a) }, '*'); return; }
  if (d.type === 'tku-dev-movemode') { moveMode = !!d.on; if (!moveMode) selectPart(null); return; }
  if (d.type === 'tku-dev-move') {   // { key, dx, dy, rot }: move a part live (saved by the page)
    EDITS.moves = EDITS.moves || {}; if (d.reset) delete EDITS.moves[d.key]; else EDITS.moves[d.key] = d.hide ? { hide: true } : { dx: +d.dx || 0, dy: +d.dy || 0, rot: +d.rot || 0, s: +d.s || 1, sl: +d.sl || 1, sw: +d.sw || 1 };
    if (d.key.startsWith('tree:')) { rebuildTrees(builtSeason); if (selPart === d.key && !(EDITS.moves[d.key] || {}).hide) treeMarkAt(d.key); else if (selPart === d.key) selectPart(null); }
    else placePart(d.key);
    return;
  }
  if (d.type === 'tku-dev-edits') {   // the development page's edits (work/places.json), tried live
    const roads0 = JSON.stringify(EDITS.roads || {}); EDITS = normEdits(d.edits); for (const b of BBS) b.el.remove(); BBS = []; bbOpen = null; rebuildBillboards(); sendCatalog();
    if (JSON.stringify(EDITS.roads) !== roads0) drawRoadEdits();
    return;
  }
  if (d.type === 'tku-dev-fly') { const it = CATALOG.find(c => c.id === d.id); if (it) flyToEntry(it); return; }
  if (d.type === 'tku-dev-map') { setLook(d.look); return; }   // the map's look: see LOOK_DEFAULT
  if (d.type !== 'tku-dev-env') return;
  if (d.manual) { fixedAt = typeof d.at === 'string' && !isNaN(new Date(d.at + '+08:00')) ? d.at : null; fixedWx = CFG.weathers[d.wx] ? d.wx : null; applyState(); }
  else { fixedAt = null; fixedWx = null; fetchWeather(); }
});


/* ---------------- the campus icons (2D only) ----------------
   Every entry of the campus list (the hand-built landmarks, the scene's places, the names in the map's tiles) gets a
   public pictogram (CNS16282, Taiwan Design Research Institute, CC BY 4.0; tools/fetch_icons.py -> work/icons.json) at its
   own spot on the ground, in the colour of its kind. A tap shows its full name. Where icons would overlap, the more
   important one shows (landmarks first, then bigger buildings) and the others wait until the map is zoomed in.
   Only the 2D view shows them (and the map's road names); the other views show no names at all. The map's own icons and
   names inside the campus are hidden, as these replace them. */
const BB_SKIP = new Set(['淡江', '淡江大學|poi/college/university']);   // names of the whole campus, not of a place on it
// which pictogram: by name first (the names say most), then by the kind OpenStreetMap gives; a teaching building otherwise
const ICON_RULES = [
  [/管制站|詢問|服務台|服務中心|校園地圖|總務處|行政大樓|輔導組|系辦|資源中心|information/, 'A001'],   // offices and services too
  [/郵局|郵箱|post_office|parcel_locker/, 'A025'],
  [/W\.C|廁所|toilets/, 'A007'],
  [/衛生保健|clinic|醫/, 'A002'],
  [/書局|便利|商店|授權校園店|convenience|books|computer|shop/, 'E008'],
  [/圖書館|自習室/, 'A060'],
  [/博物館|展示廳|展覽廳|藝術中心|校史館|museum|art_gallery\/(?!artwork)/, 'A059'],
  [/音樂廳|劇場|表演廳|theatre/, 'E013'],
  [/會議|茶藝廳/, 'E015'],
  [/宿舍|學舍|松濤\d館|dormitory|lodging/, 'E003'],   // 松濤1館…5館, not 松濤廣場
  [/游泳/, 'D002'], [/體育館/, 'D003'], [/網球|tennis/, 'D005'], [/籃球|basketball/, 'D006'],
  [/操場|球場|排球|溜冰|司令臺|running|pitch|stadium/, 'D001'],
  [/機車停車|motorcycle_parking/, 'B017'], [/停車場|parking/, 'B015'],
  [/淡江大學站|bus_stop|bus_station/, 'B007'],
  [/咖啡|鬆餅|cafe/, 'E002'],
  [/餐廳|美食|小小麥|古今中外|restaurant|food_court|deli|fast_food/, 'E001'],
  [/碑|銅像|銅雕|雕像|里程碑|牆|少女|旅者|溫馨|黃河母親|鐘塔|CESSNA|PL-1|F-100|UH-1|C-45|artwork|memorial|monument|aircraft/, 'C017'],
  [/花園|庭園|噴水池|噴泉|休憩|花架|覺軒|福園|瀛苑|亭|廣場|草坪|大道|克難坡|garden|park|shelter|lake|grass|recreation_ground|square/, 'C007'],
];
const iconFor = it => { const s = it.name + ' ' + (it.kind || ''); const r = ICON_RULES.find(([re]) => re.test(s)); return r ? r[1] : 'A061'; };
/* the categories (each with its colour: muted, in the map's own palette; the figure is the paper colour) and the hand
   edits from the development page, kept in work/places.json (PLACE_EDITS):
   { categories: [{ name, colour, was }], items: { <entry id>: { name, cat, icon, hidden } } }
   name: the name shown instead of the map data's; cat: its category; icon: its pictogram; hidden: left out (a repeat).
   Without an edit an entry's category follows its pictogram (CAT_OF_ICON); roads and paths are 道路與步道. */
const CAT_DEFAULT = [['教學與研究', '#2f5d50'], ['圖書與自習', '#2f5d50'], ['展演與會議', '#7a5c86'], ['行政與服務', '#3f6b8a'],
  ['餐飲與購物', '#b0623a'], ['宿舍與住宿', '#8a6d3b'], ['運動場地', '#3b7f86'], ['交通與停車', '#4a5a8c'], ['公園與庭園', '#5f7f3a'],
  ['雕塑與紀念碑', '#5f7f3a'], ['道路與步道', '#7b7466']].map(([name, colour]) => ({ name, colour }));
const CAT_OF_ICON = { A061: '教學與研究', A060: '圖書與自習', A059: '展演與會議', E013: '展演與會議', E015: '展演與會議',
  A001: '行政與服務', A002: '行政與服務', A007: '行政與服務', A025: '行政與服務', E001: '餐飲與購物', E002: '餐飲與購物', E008: '餐飲與購物',
  E003: '宿舍與住宿', D001: '運動場地', D002: '運動場地', D003: '運動場地', D005: '運動場地', D006: '運動場地',
  B007: '交通與停車', B015: '交通與停車', B017: '交通與停車', C007: '公園與庭園', C017: '雕塑與紀念碑' };
const UNSORTED = { name: '未分類', colour: '#6f7a72' };
const normEdits = e => ({ categories: e && e.categories && e.categories.length ? e.categories : CAT_DEFAULT, items: (e && e.items) || {}, moves: (e && e.moves) || {}, npcs: (e && e.npcs) || {}, views: (e && e.views) || {}, roads: (e && e.roads) || {} });
let EDITS = normEdits(typeof PLACE_EDITS !== 'undefined' ? PLACE_EDITS : null);
// a category renamed on the development page keeps its old names in `was`, so entries sorted by their pictogram still find it
const catOf = name => EDITS.categories.find(c => c.name === name) || EDITS.categories.find(c => (c.was || []).includes(name)) || UNSORTED;
// an entry as shown: its name, pictogram, category and whether it is left out
function placeOf(it) {
  const e = EDITS.items[it.id] || {}, icon = e.icon && ICONS[e.icon] ? e.icon : iconFor(it);
  const auto = it.group === 'road' ? '道路與步道' : CAT_OF_ICON[icon] || '教學與研究';
  return { name: e.name || it.name, icon, cat: catOf(e.cat || auto).name, hidden: !!e.hidden, outside: !!e.outside, at: Array.isArray(e.at) ? e.at : null };   // outside: it opens onto the outside (its icon always shows)   // at: its icon moved by hand (plot metres)
}
const ICONS = (typeof POI_ICONS !== 'undefined' && POI_ICONS.icons) || {};
function iconSvg(id) {
  const ic = ICONS[id]; if (!ic) return '';
  return `<svg viewBox="0 0 ${ic.size} ${ic.size}" aria-hidden="true">` + ic.paths.map(([d, c, rule]) =>
    `<path d="${d}" fill-rule="${rule}" fill="${c === 'w' ? 'var(--ic-bg)' : 'currentColor'}"/>`).join('') + '</svg>';
}
const bbLayer = document.createElement('div'); bbLayer.className = 'bb-layer'; document.body.appendChild(bbLayer);
let BBS = [], bbOpen = null;   // bbOpen: the icon showing its name
// buildings for the occlusion test: footprints with their heights, in a 20 m grid
const OCC = { cell: 20, grid: new Map(), maxH: 0 };
function buildOccluders() {
  OCC.grid.clear(); OCC.maxH = 0;
  for (const p of PICKS) for (const fp of p.fps) {
    if (!fp || fp.length < 3) continue;
    const xs = fp.map(q => q[0]), ys = fp.map(q => q[1]), e = { fp, h: p.h || 6, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    OCC.maxH = Math.max(OCC.maxH, e.h);
    for (let i = Math.floor(e.box[0] / OCC.cell); i <= Math.floor(e.box[2] / OCC.cell); i++)
      for (let j = Math.floor(e.box[1] / OCC.cell); j <= Math.floor(e.box[3] / OCC.cell); j++) {
        const k = i + ',' + j; if (!OCC.grid.has(k)) OCC.grid.set(k, []); OCC.grid.get(k).push(e);
      }
  }
}
// is the spot (x, y, z) hidden behind a building, seen along d (a unit vector from the spot toward the camera)?
function occluded(x, y, z, d) {
  if (d[2] <= .02) return false;
  const top = OCC.maxH + 1, n = Math.min(160, Math.ceil((top - z) / d[2] / 2.5));
  for (let k = 1; k <= n; k++) {
    const t = k * 2.5, px = x + d[0] * t, py = y + d[1] * t, pz = z + d[2] * t; if (pz > top) break;
    const cell = OCC.grid.get(Math.floor(px / OCC.cell) + ',' + Math.floor(py / OCC.cell)); if (!cell) continue;
    for (const e of cell) if (pz < e.h && px >= e.box[0] && px <= e.box[2] && py >= e.box[1] && py <= e.box[3] && inPoly([px, py], e.fp)) return true;
  }
  return false;
}
// show or hide an icon's name (one at a time)
function openIcon(b) {
  if (bbOpen && bbOpen !== b) bbOpen.el.classList.remove('open');
  bbOpen = b && bbOpen !== b ? b : null;
  if (bbOpen) bbOpen.el.classList.add('open'); else if (b) b.el.classList.remove('open');
}
function rebuildBillboards() {
  buildOccluders();
  const order = { '地標': 0, '建築': 1, '地點': 2, '地圖標示': 3 }, seen = [];
  // roads and paths are named along themselves by the map (in 2D): no icon for them
  const list = CATALOG.filter(it => !BB_SKIP.has(it.name) && !BB_SKIP.has(it.name + '|' + it.kind) && it.group !== 'road' && !placeOf(it).hidden).map(it => {
    let at, area = 0, building = null;
    if (it.fps) {   // on its biggest part: a group's middle can fall far from any of it (操場與球場 spans the whole campus)
      const big = it.fps.reduce((m, fp) => areaOf(fp) > areaOf(m) ? fp : m), xs = big.map(p => p[0]), ys = big.map(p => p[1]);
      at = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      if (!inPoly(at, big)) at = big.reduce((s, p) => [s[0] + p[0] / big.length, s[1] + p[1] / big.length], [0, 0]);
      area = it.fps.reduce((s, fp) => s + areaOf(fp), 0); building = it;
    } else {
      at = it.at; let b = buildingAt(at[0], at[1]);
      // a room set in a building by hand (landmarks/18-shops.js, 20-rooms.js) whose map point falls outside the drawn outline
      const sh = typeof SHOPS !== 'undefined' && SHOPS.find(q => (q.name === it.name || Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) < 2) && Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) < 15);
      if (sh && (!b || b.name !== sh.building)) { const hb = PICKS.find(P => P.name === sh.building); if (hb && !hiddenPick(hb)) b = hb; }   // (a building left out of the list cannot be picked: the place stands alone)
      area = b ? b.fps.reduce((s, fp) => s + areaOf(fp), 0) / 4 : 0; building = b;
    }
    const pl = placeOf(it); if (pl.at) at = pl.at;
    const outside = pl.outside || (!it.fps && typeof SHOPS !== 'undefined' && SHOPS.some(q => q.outside && Math.hypot(q.at[0] - it.at[0], q.at[1] - it.at[1]) < 4));
    return { it, at, z: 0, rank: order[it.cat] * 1e7 - area, building, outside, icon: pl.icon, name: pl.name, colour: catOf(pl.cat).colour };
  }).sort((a, b) => a.rank - b.rank).filter(b => {   // the same name within 30 m: one icon
    if (seen.some(s => s.name === b.name && Math.hypot(s.at[0] - b.at[0], s.at[1] - b.at[1]) < 30)) return false;
    seen.push({ name: b.name, at: b.at }); return true;
  });
  const keep = new Map(BBS.map(b => [b.it.id, b.el]));
  BBS = list.map(b => {
    let el = keep.get(b.it.id);
    if (el) keep.delete(b.it.id);
    else {
      el = document.createElement('button'); el.type = 'button'; el.className = 'bb';
      el.innerHTML = `<span class="ic">${iconSvg(b.icon)}</span><span class="nm"></span>`;
      el.querySelector('.nm').textContent = b.name; el.setAttribute('aria-label', b.name);
      if (b.it.rec) {   // a food pick (landmarks/25-food-picks.js): its dishes under its name
        const r = document.createElement('small'); r.textContent = '推薦：' + b.it.rec; el.querySelector('.nm').appendChild(r);
        el.setAttribute('aria-label', b.name + '，推薦：' + b.it.rec); }
      el.style.setProperty('--ic', b.colour);
      el.onclick = e => { e.stopPropagation(); if (moveMode) return; const b = BBS.find(q => q.el === el); if (b === bbOpen) openIcon(null); else focusIcon(b); };   // again: closes
      el.onpointerdown = e => iconDragStart(e, el);
      bbLayer.appendChild(el);
    }
    return { ...b, el, shown: null, pos: new THREE.Vector4() };
  });
  for (const el of keep.values()) el.remove();
  if (bbOpen) bbOpen = BBS.find(q => q.el === bbOpen.el) || null;
}
/* 2D: every NPC's tag (p1, c1, b1…) where it is, and the way it is going: a line from it along its path to its next stop */
const npcLayer = document.createElement('div'); npcLayer.className = 'npc-layer'; document.body.appendChild(npcLayer);
let npcEls = null, npcLines = null, npcStartEls = null;
const NPC_COL = { ped: [.24, .62, .35], car: [.9, .45, .12], bus: [.18, .42, .78] };
// per frame, the 2D marks are moved without reading the page's layout (a read after the writes made the browser lay the
// page out again every frame): the canvas size is kept from the map's resize, and a style is written only when it changes
let viewW = 0, viewH = 0;
let viewHooked = false;
const viewSize = () => { if (!viewHooked) { viewHooked = true; map.on('resize', () => { viewW = 0; }); }
  if (!viewW) { const c = map.getCanvas(); viewW = c.clientWidth; viewH = c.clientHeight; } return [viewW, viewH]; };
const setStyle = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.style[k] = v; } };
const setProp = (el, k, v) => { if (el[k] !== v) el[k] = v; };
function placeNpcTags() {
  // only on the development page (the map inside its frame): visitors see the people and cars, not their numbers or routes
  const on = window.parent !== window && mode === '2d' && AGENTS.length; setProp(npcLayer, 'hidden', !on); if (npcLines) npcLines.visible = !!on;
  if (!on) return;
  if (!npcEls) npcEls = AGENTS.map(a => { const el = document.createElement('span'); el.className = 'npc-tag ' + a.kind; el.textContent = a.tag; npcLayer.appendChild(el); return el; });
  const [W, H] = viewSize(), M = camera.projectionMatrix, v = new THREE.Vector4();
  // each loop's start (and stops): a small mark where it is
  if (!npcStartEls) npcStartEls = new Map();
  for (const a of AGENTS) { let els = npcStartEls.get(a) || []; const P = a.loop ? a.loop.pts : [];
    const marks = P.map((p, i) => ({ p, i })).filter(({ p, i }) => i === 0 || p.dwell > 0);   // the start, then each stop
    while (els.length < marks.length) { const el = document.createElement('span'); npcLayer.appendChild(el); els.push(el); }
    npcStartEls.set(a, els);
    els.forEach((el, j) => { const m = marks[j]; if (!m) { setStyle(el, 'display', 'none'); return; }
      setProp(el, 'className', m.i === 0 ? 'npc-start' : 'npc-start stop'); setProp(el, 'textContent', m.i === 0 ? `${a.tag} 起點 ${P[0].dwell || 0}秒` : `${a.tag} 停靠${m.i + 1} ${m.p.dwell}秒`);
      v.set(m.p.x, m.p.y, .5, 1).applyMatrix4(M);
      const x = (v.x / v.w + 1) / 2 * W, y = (1 - v.y / v.w) / 2 * H, show = v.w > 0 && x > -40 && x < W + 40 && y > -20 && y < H + 20;
      setStyle(el, 'display', show ? '' : 'none'); if (show) setStyle(el, 'transform', `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`); }); }
  AGENTS.forEach((a, i) => { if (a.x == null) return; v.set(a.x, a.y, 1.5, 1).applyMatrix4(M);
    const x = (v.x / v.w + 1) / 2 * W, y = (1 - v.y / v.w) / 2 * H, show = v.w > 0 && x > -20 && x < W + 20 && y > -20 && y < H + 20;
    setStyle(npcEls[i], 'display', show ? '' : 'none'); if (show) setStyle(npcEls[i], 'transform', `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`);
    setProp(npcEls[i], 'className', 'npc-tag ' + a.kind + (a === npcSel ? ' sel' : '')); });
  // the paths: one line set, refilled each frame
  const pos = [], col = [];
  for (const a of AGENTS) { if (!a.loop) continue; const P = a.loop.pts;   // a loop route: the whole round, out red, back blue, reverse yellow (worked out once)
    if (!a.loop.lines) { a.loop.lines = { pos: [], col: [] }; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], h = legColour(P, k), c = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]; a.loop.lines.pos.push(p.x, p.y, .4, q.x, q.y, .4); a.loop.lines.col.push(...c, ...c); } }
    for (const x of a.loop.lines.pos) pos.push(x); for (const x of a.loop.lines.col) col.push(x); }
  for (const a of AGENTS) { if (!a.path || a.x == null) continue; const c = NPC_COL[a.kind]; let px = a.x, py = a.y;
    for (let k = a.seg + 1; k < a.path.length; k++) { const q = a.G.nodes[a.path[k]]; pos.push(px, py, .4, q[0], q[1], .4); col.push(...c, ...c); px = q[0]; py = q[1]; } }
  if (!npcLines) { npcLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, depthTest: false })); npcLines.frustumCulled = false; npcLines.renderOrder = 4; WORLD.add(npcLines); }
  // the same GPU buffers frame after frame (a new buffer every frame was never freed: the GPU's memory grew by gigabytes);
  // made bigger, and the old ones freed, only when the lines outgrow them
  const G = npcLines.geometry, need = pos.length / 3;
  if (!G.attributes.position || G.attributes.position.count < need) {
    G.dispose(); const cap = Math.max(256, Math.ceil(need * 1.5));
    G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
  }
  G.attributes.position.array.set(pos); G.attributes.color.array.set(col); G.attributes.position.needsUpdate = true; G.attributes.color.needsUpdate = true;
  G.setDrawRange(0, need);
}
// a three.js object taken off the map: its geometries and materials freed on the GPU too
const disposeObj = o => o && o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) (Array.isArray(q.material) ? q.material : [q.material]).forEach(m => m.dispose()); });
function placeBillboards() {
  const on = mode === '2d';
  setProp(bbLayer, 'hidden', !on);
  if (!on || !BBS.length) return;
  const [W, H] = viewSize(), boxes = [], M = camera.projectionMatrix, R = 15;
  // the icons stand still on the ground: placed again only when the view moved, an icon opened or the list changed
  const key = M.elements.join() + '|' + W + 'x' + H + '|' + BBS.length + '|' + (bbOpen ? bbOpen.it.id : '') + '|' + curHall;
  if (key === placeBillboards.last) return; placeBillboards.last = key;
  const night = U.uNight.value > .45; if (bbLayer._night !== night) { bbLayer._night = night; bbLayer.classList.toggle('night', night); }
  // the open one first, so it always shows; then by rank
  for (const b of bbOpen ? [bbOpen, ...BBS.filter(q => q !== bbOpen)] : BBS) {
    const v = b.pos.set(b.at[0], b.at[1], 0, 1).applyMatrix4(M);
    let show = v.w > 0, x = 0, y = 0;
    if (show) {
      x = (v.x / v.w + 1) / 2 * W; y = (1 - v.y / v.w) / 2 * H;
      show = x > -R && x < W + R && y > -R && y < H + R;
    }
    if (PLACES_INSIDE_ON_PICK && show && b !== bbOpen && b.building && !b.it.fps && !b.outside && b.building.name !== curHall) show = false;   // a place inside a building: only with it picked (one opening outside always shows); off for now (the user): every place shows
    if (show) {
      const box = [x - R, y - R, x + R, y + R];
      show = b === bbOpen || !boxes.some(q => q[0] < box[2] && box[0] < q[2] && q[1] < box[3] && box[1] < q[3]);
      if (show) boxes.push(box);
    }
    if (show !== b.shown) { b.el.style.display = show ? '' : 'none'; b.shown = show; }
    if (show) setStyle(b.el, 'transform', `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`);
  }
}
// the map's own names of buildings and roads show only in 2D (place and water names stay)
const NAMED = new Set(['transportation_name', 'poi', 'housenumber', 'building', 'aerodrome_label']);
// the neighbourhoods round the campus students know by name (淡江時報 2019〈五虎崗上大學城〉's 生活圈; their edges are
// not drawn anywhere: each a name at about its middle, read from the article's directions). Shown in 2D with the
// road names; a tap flies there. 淡江學園 (the fifth, a dormitory in 北淡水) is left out: its place is not confirmed.
const CAMPUS_LABEL_AT = [-5, 35], CAMPUS_LABEL_MAXZOOM = 16.6;   // 淡江大學's own name: only when zoomed out (its icons need the room up close)
const inRingGrown = (p, r, d) => inPoly(p, r) || r.some((a, i) => { const b = r[(i + 1) % r.length], ex = b[0] - a[0], ey = b[1] - a[1], L2 = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / L2)); return Math.hypot(p[0] - a[0] - ex * t, p[1] - a[1] - ey * t) < d; });
const shopAreaAt = p => AREAS.find(a => a.shops && inRingGrown(p, a.ring, 8));   // a shop of a drawn neighbourhood (within 8 m of its edge)
const AREAS = [   // ring: its rough extent, cut at the campus edge: 金雞母 the two 淡大金雞母 communities' OSM outlines; 大學城 past 翰林橋, the shops of 北新路182巷 (meeting 大田寮 by the 紅27 stop); 大田寮 the shops along 學府路 outside the sports ground, 水源街 a band along 水源街二段 (圖書館側門 to the 120巷 corner) and its 74巷, 92巷 lanes (fitted to the shops OpenStreetMap lists; 推定)
  { name: '大學城', at: [250, 262], note: '從商管大樓過翰林橋，北新路182巷一帶', shops: true, fill: '#e3ad9e', edge: '#a8614f', ink: ['#a8614f', '#f0b39f'],
    ring: [[160.8, 271.6], [161.2, 284.5], [169.9, 297.9], [162.9, 310.0], [164.7, 324.3], [152.7, 333.7], [150.0, 346.8], [154.2, 356.7], [164.1, 360.7], [170.7, 359.0], [176.3, 353.4], [178.4, 341.3], [176.2, 330.3], [185.9, 323.7], [192.1, 325.7], [205.0, 345.0], [270.0, 348.0], [322.0, 322.0], [328.8, 268.5], [332.0, 265.3], [345.3, 261.7], [349.3, 256.2], [350.2, 249.5], [347.2, 242.2], [337.7, 234.0], [341.8, 216.1], [340.8, 209.1], [335.8, 203.0], [325.2, 197.9], [322.0, 182.0], [313.1, 175.4], [312.5, 159.5], [306.9, 153.9], [296.7, 150.3], [294.2, 139.5], [290.2, 134.0], [279.7, 130.8], [271.4, 134.7], [258.7, 151.5], [184.5, 206.9], [150.6, 249.2]] },
  { name: '金雞母', at: [322, 30], note: '淡大金雞母社區（一期、二期），北新路184巷旁', shops: true, fill: '#c4b2e2', edge: '#76619c', ink: ['#76619c', '#c7b5ea'],
    ring: [[274.1, -22.8], [280.8, 46.3], [286.6, 49.1], [288.4, 52.3], [292.0, 134.7], [298.3, 143.3], [304.9, 146.0], [310.7, 145.1], [318.1, 140.2], [346.1, 138.1], [349.4, 123.2], [365.3, 119.7], [368.2, 116.2], [368.1, 55.5], [373.8, 52.8], [381.5, 56.9], [388.5, 56.8], [394.2, 52.9], [396.8, 46.5], [395.9, 40.7], [391.7, 35.5], [375.7, 29.1], [364.7, 29.4], [354.3, 17.3], [350.8, -10.5], [353.6, -18.7], [360.6, -23.2], [363.7, -28.4], [361.0, -49.9], [353.0, -53.6], [315.3, -50.0], [309.3, -55.1], [299.8, -58.5], [293.2, -64.5], [272.3, -63.2]] },
  { name: '水源街', at: [45, -175], note: '圖書館側門外的水源街二段，與74巷、92巷的店家', shops: true, fill: '#94d0cb', edge: '#2f7c76', ink: ['#2f7c76', '#8fe0d8'],
    ring: [[76.9, -255.1], [30.9, -278.5], [21.6, -278.1], [14.2, -272.6], [11.0, -264.0], [12.5, -256.2], [29.7, -241.2], [-0.4, -172.5], [-0.6, -164.5], [5.4, -150.9], [-32.1, -121.6], [-79.4, -74.8], [-83.6, -55.3], [-75.6, -43.0], [-24.6, -90.8], [-24.4, -91.0], [7.0, -115.2], [32.1, -134.5], [39.6, -140.2], [39.7, -140.3], [103.4, -184.9], [114.1, -194.4], [128.9, -211.4], [175.7, -265.8], [175.9, -266.0], [183.3, -273.0], [183.5, -273.2], [183.8, -273.4], [184.0, -273.5], [184.3, -273.6], [184.6, -273.7], [184.9, -273.8], [185.2, -273.8], [185.5, -273.8], [185.8, -273.8], [186.1, -273.8], [186.3, -273.7], [186.6, -273.6], [193.4, -270.5], [191.8, -275.1], [182.6, -283.7], [170.4, -287.0], [158.1, -284.1], [95.8, -214.8], [91.9, -216.9], [90.9, -223.3], [114.6, -252.2], [116.4, -264.1], [109.8, -272.2], [100.3, -273.7], [93.2, -270.0], [81.6, -256.2]] },
  { name: '大田寮', at: [-90, 330], note: '運動場、體育館外的學府路一帶（含學府路198巷）', shops: true, fill: '#ecd383', edge: '#9a7618', ink: ['#8f6c12', '#f2d98c'],
    ring: [[-215.6, 316.3], [-215.0, 320.0], [-214.1, 321.8], [-214.2, 324.1], [-227.1, 345.2], [-228.5, 348.9], [-228.3, 352.6], [-227.2, 355.5], [-224.7, 358.3], [-222.0, 359.8], [-219.3, 360.4], [-216.4, 360.1], [-214.3, 359.4], [-211.9, 357.8], [-210.1, 355.6], [-197.4, 335.1], [-195.5, 333.7], [-193.6, 333.5], [-150.0, 360.0], [-60.1, 392.0], [-53.3, 392.5], [-51.4, 394.3], [-50.4, 398.4], [-48.9, 401.2], [-46.1, 403.6], [-43.4, 404.7], [-39.3, 404.8], [-35.0, 403.0], [-32.3, 399.9], [-30.3, 394.7], [-27.8, 393.1], [30.0, 395.0], [100.0, 330.0], [150.0, 250.0], [135.0, 239.5], [130.0, 243.4], [126.4, 251.8], [121.5, 259.6], [120.1, 260.9], [117.5, 261.4], [102.2, 257.4], [98.3, 259.2], [88.5, 270.4], [71.5, 297.5], [70.2, 298.6], [68.7, 299.1], [66.7, 298.8], [51.0, 292.1], [49.7, 291.2], [48.8, 289.8], [48.6, 287.8], [53.7, 254.7], [42.0, 253.1], [29.6, 256.5], [12.4, 286.0], [10.2, 322.0], [8.9, 324.3], [6.3, 325.3], [-9.9, 325.6], [-11.8, 325.1], [-66.1, 288.2], [-67.4, 286.7], [-67.8, 285.2], [-67.4, 283.2], [-55.1, 256.2], [-54.2, 254.9], [-52.8, 254.1], [-50.1, 254.1], [-11.2, 267.5], [-11.0, 264.2], [-30.5, 255.8], [-32.3, 253.7], [-32.4, 251.2], [-95.2, 253.7], [-106.2, 262.6], [-99.4, 271.9], [-98.8, 273.8], [-99.2, 275.8], [-100.5, 277.3], [-107.6, 282.2], [-109.7, 282.9], [-111.9, 282.4], [-124.4, 275.0], [-136.1, 275.2], [-143.1, 271.8], [-154.3, 268.8], [-163.0, 260.7], [-171.1, 258.0], [-186.7, 259.2], [-190.2, 269.3], [-199.7, 290.4]] },
];
// 淡江大學's own name: an element over the icons (they are elements too, above the map), in 2D when zoomed out
let CAMPUS_NAME = null;
function campusName() {
  if (CAMPUS_NAME) return; const el = CAMPUS_NAME = document.createElement('div'); el.className = 'campus-name'; el.textContent = '淡江大學'; el.hidden = true; document.body.appendChild(el);
  el.addEventListener('click', e => { e.stopPropagation(); openIcon(null); setHall(null); map.flyTo({ ...HOME, pitch: 0, bearing: map.getBearing(), padding: NO_PAD, duration: 900 }); });
  map.on('move', placeCampusName); placeCampusName();
}
function placeCampusName() {
  const el = CAMPUS_NAME; if (!el) return; const z = map.getZoom(), on = mode === '2d' && z > 13.5 && z < CAMPUS_LABEL_MAXZOOM;
  el.hidden = !on; if (!on) return;
  const q = map.project(toLngLat(CAMPUS_LABEL_AT)); el.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -50%)`;
  el.style.fontSize = Math.round(18 + (Math.min(16.5, Math.max(14, z)) - 14) * 4) + 'px';
}
function addAreaLabels() {
  const fonts = map.getStyle().layers.map(l => l.layout && l.layout['text-font']).filter(f => Array.isArray(f));
  const font = fonts.find(f => /Bold/.test(f[0])) || fonts[0] || ['Noto Sans Bold'];   // bold, unlike the roads
  map.addSource('areas', { type: 'geojson', data: { type: 'FeatureCollection', features: AREAS.map(a => ({ type: 'Feature', properties: { name: a.name, ink: a.ink[0], inkN: a.ink[1] }, geometry: { type: 'Point', coordinates: toLngLat(a.at) } })) } });
  // their areas, tinted like the campus's (addZones) but paler: under the lawns, roads and buildings
  const layers = map.getStyle().layers, firstRoad = layers.find(l => l['source-layer'] === 'transportation');
  const firstGround = layers.find(l => l.type === 'fill' && ['park', 'landcover', 'landuse'].includes(l['source-layer']));
  for (const [k, a] of AREAS.entries()) { const r = a.ring.map(toLngLat);
    map.addSource('area-' + k, { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...r, r[0]]] } } });
    map.addLayer({ id: 'area-' + k, type: 'fill', source: 'area-' + k, paint: { 'fill-color': a.fill, 'fill-opacity': .8 } }, (firstGround || firstRoad || {}).id);
    map.addLayer({ id: 'area-' + k + '-edge', type: 'line', source: 'area-' + k, paint: { 'line-color': a.edge, 'line-width': 2.4, 'line-dasharray': [3, 1.5], 'line-opacity': .95 } }, firstRoad && firstRoad.id);
    PAINTS.push(['area-' + k, 'fill-color', a.fill, true], ['area-' + k + '-edge', 'line-color', a.edge, false]); }
  map.addLayer({ id: 'area-labels', type: 'symbol', source: 'areas', minzoom: 14.5,
    layout: { 'text-field': ['get', 'name'], 'text-font': font, 'text-size': ['interpolate', ['linear'], ['zoom'], 15, 16, 18, 24], 'text-letter-spacing': .3, 'text-allow-overlap': true, visibility: 'none' },
    paint: { 'text-color': ['get', 'ink'], 'text-halo-color': '#fff6e6', 'text-halo-width': 2.4 } });
  campusName();
}
function namesForMode() {
  if (!styleReady) return;
  const vis = mode === '2d' ? 'visible' : 'none';
  if (map.getLayer('area-labels')) map.setLayoutProperty('area-labels', 'visibility', vis);
  placeCampusName();
  for (const l of map.getStyle().layers) if (l.type === 'symbol' && NAMED.has(l['source-layer']) && map.getLayoutProperty(l.id, 'visibility') !== vis) map.setLayoutProperty(l.id, 'visibility', vis);
}
// the map's own icons and names inside the campus give way to the billboards
function hideTileLabelsOnCampus() {
  const r = CAMPUS.map(toLngLat), ring = [...r, r[0]], campus = { type: 'MultiPolygon', coordinates: [[ring], ...AREAS.filter(a => a.shops).map(a => { const q = a.ring.map(toLngLat); return [[...q, q[0]]]; })] };   // and the drawn neighbourhoods: their shops are our icons
  for (const l of map.getStyle().layers) if (l.type === 'symbol' && /^poi_|^water_name_point/.test(l.id)) {
    const f = map.getFilter(l.id); map.setFilter(l.id, f ? ['all', f, ['!', ['within', campus]]] : ['!', ['within', campus]]);
  }
}

/* ---------------- the map's look: labels and roads ----------------
   LOOK_DEFAULT is what the page shows. The development page (dev/) sends { type: 'tku-dev-map', look } to try others live;
   a look chosen there is made the default by copying it here. */
const LOOK_DEFAULT = {
  labels: { place: true, road: true, poi: true, transit: true, water: true },   // place names, road names, shops and places, transit, water names
  lang: 'zh',              // 'both' (English and Chinese), 'zh', 'en'
  textScale: 1.1,          // text size, × the style's (a little larger, so the labels lead)
  roadWidth: 1,            // road and path width, × the style's
  roadStyle: 'asphalt',    // 'paper' (white roads, tan edges), 'asphalt' (grey, white centre lines), 'plain' (no edges)
  paths: 'solid',          // footpaths: 'dashed', 'solid', 'hidden'
};
const ROAD_STYLES = {
  paper: { road: ROAD, edge: ROAD_EDGE, path: ROAD, edges: true, centre: false },
  asphalt: { road: '#b9b2b5', edge: '#958d92', path: '#e4dccd', edges: true, centre: true },
  plain: { road: '#e7e0d3', edge: ROAD_EDGE, path: '#dcd2c0', edges: false, centre: false },
};
let LOOK = JSON.parse(JSON.stringify(LOOK_DEFAULT)), styleReady = false;
const LABEL_KIND = id => /^label_/.test(id) ? 'place' : /^highway-name|^road_one_way/.test(id) ? 'road' : /^poi_r/.test(id) ? 'poi'
  : /^poi_transit|^airport/.test(id) ? 'transit' : /water_name|waterway_line_label/.test(id) ? 'water' : null;
const TEXT = {
  // Chinese where there is any; a place with only a Latin name (7-Eleven, La new) keeps it, so nothing loses its label
  zh: ['coalesce', ['get', 'name:nonlatin'], ['get', 'name'], ['get', 'name:latin'], ['get', 'name_en']],
  en: ['coalesce', ['get', 'name:latin'], ['get', 'name_en'], ['get', 'name']],
};
const BASE = new Map();   // the style's own text and width settings, before any change: layer id -> { tf, ts, lw, dash }
// a number, or a zoom curve ['interpolate', type, ['zoom'], z1, v1, z2, v2 …], times k
const times = (v, k) => typeof v === 'number' ? (typeof k === 'number' ? v * k : ['*', v, k])
  : Array.isArray(v) && v[0] === 'interpolate' ? v.map((x, i) => i >= 4 && i % 2 === 0 ? (typeof x === 'number' && typeof k === 'number' ? x * k : ['*', x, k]) : x) : v;

function setBase(id, prop, c) { const p = PAINTS.find(q => q[0] === id && q[1] === prop); if (p) p[2] = c; }
const isRoad = l => l['source-layer'] === 'transportation' && l.type === 'line' && !/rail/.test(l.id);
const isPath = l => /path_pedestrian/.test(l.id);
// white dashes down the middle of the bigger roads (the 'asphalt' style), as on the 3D page
function addCentreLines(map) {
  const layers = map.getStyle().layers, src = (layers.find(l => l['source-layer'] === 'transportation') || {}).source;
  if (!src) return;
  const before = layers.find(l => /^bridge_/.test(l.id) || l.type === 'symbol');
  map.addLayer({ id: 'road-centre-line', type: 'line', source: src, 'source-layer': 'transportation',
    filter: ['all', ['==', ['geometry-type'], 'LineString'], ['in', ['get', 'class'], ['literal', ['trunk', 'primary', 'secondary', 'tertiary']]], ['!=', ['get', 'brunnel'], 'tunnel']],
    layout: { 'line-cap': 'butt', visibility: 'none' },
    paint: { 'line-color': '#f4efe2', 'line-dasharray': [2, 2.5], 'line-width': ['interpolate', ['exponential', 1.2], ['zoom'], 15, .5, 20, 2] } }, before && before.id);
  PAINTS.push(['road-centre-line', 'line-color', '#f4efe2', false]);
}
function applyLook() {
  if (!styleReady) return;
  const L = LOOK, rs = ROAD_STYLES[L.roadStyle] || ROAD_STYLES.paper;
  for (const l of map.getStyle().layers) {
    const id = l.id;
    if (!BASE.has(id)) BASE.set(id, l.type === 'symbol' ? { tf: map.getLayoutProperty(id, 'text-field'), ts: map.getLayoutProperty(id, 'text-size') }
      : l.type === 'line' ? { lw: map.getPaintProperty(id, 'line-width'), dash: map.getPaintProperty(id, 'line-dasharray'), lo: map.getPaintProperty(id, 'line-opacity') } : {});
    const B = BASE.get(id), kind = l.type === 'symbol' ? LABEL_KIND(id) : null;
    try {
      if (kind) {
        map.setLayoutProperty(id, 'visibility', L.labels[kind] === false ? 'none' : 'visible');
        if (B.tf) map.setLayoutProperty(id, 'text-field', L.lang === 'zh' ? TEXT.zh : L.lang === 'en' ? TEXT.en : B.tf);
        if (B.ts != null) map.setLayoutProperty(id, 'text-size', times(B.ts, L.textScale));
      }
      if (isRoad(l)) {
        if (B.lw != null) map.setPaintProperty(id, 'line-width', times(B.lw, L.roadWidth));
        if (!B.hideSet) { map.setPaintProperty(id, 'line-opacity', hideable(B.lo)); B.hideSet = true; }
        const casing = /casing/.test(id);
        if (isPath(l)) {
          if (!casing) { setBase(id, 'line-color', rs.path); map.setPaintProperty(id, 'line-dasharray', L.paths === 'solid' ? null : B.dash); }
          map.setLayoutProperty(id, 'visibility', L.paths === 'hidden' ? 'none' : 'visible');
        } else if (casing) { setBase(id, 'line-color', rs.edge); map.setLayoutProperty(id, 'visibility', rs.edges ? 'visible' : 'none'); }
        else setBase(id, 'line-color', rs.road);
      }
      if (id === 'road-centre-line') { map.setLayoutProperty(id, 'visibility', rs.centre ? 'visible' : 'none'); map.setPaintProperty(id, 'line-width', times(B.lw, L.roadWidth)); }
    } catch (err) { console.warn('look', id, err); }
  }
  if (map.getSource('road-edits')) for (const cap of ['butt', 'round']) {   // the roads set on the page: the same colours as the rest
    setBase('road-edits-' + cap, 'line-color', rs.road); setBase('road-edits-path-' + cap, 'line-color', rs.path); setBase('road-edits-edge-' + cap, 'line-color', rs.edge);
    map.setLayoutProperty('road-edits-edge-' + cap, 'visibility', rs.edges ? 'visible' : 'none');
  }
  paintMap(lastNight, lastWet);   // the colours, for the time of day
}
function setLook(look) {
  const D = LOOK_DEFAULT, x = look || {};
  LOOK = { ...D, ...x, labels: { ...D.labels, ...(x.labels || {}) } };
  applyLook();
}

/* the sky and the far haze, drawn first in the three.js layer, over MapLibre's own sky. MapLibre puts its sky line where
   it would be with the view centred (it does not count the 3D view's padding), a little below the true horizon, and stops
   drawing the ground well short of that line, which left a strip of plain paper between the two. Here the sky runs down
   to the true horizon, then a haze over the far ground, fading out just past the last of the ground MapLibre draws. */
const hex3 = h => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const SKYU = { uTop: { value: hex3('#8fc0e6') }, uHor: { value: hex3('#e3edf0') }, uFog: { value: hex3('#eef0ea') }, uH: { value: 2 }, uE: { value: 2 }, uF: { value: 2 } };
const SKY = new THREE.Scene(), skyCam = new THREE.Camera();
SKY.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: SKYU, depthTest: false, depthWrite: false, transparent: true,
  vertexShader: 'varying float vY; void main() { vY = position.y; gl_Position = vec4(position.xy, 0., 1.); }',
  // heights in clip space (-1 bottom, 1 top): uH the true horizon, uE the far edge of the drawn ground, uF the haze's end
  fragmentShader: `uniform vec3 uTop, uHor, uFog; uniform float uH, uE, uF; varying float vY;
    void main() {
      if (vY < uF) discard;
      vec3 c; float a = 1.;
      if (vY >= uH) c = mix(uHor, uTop, smoothstep(0., .9, vY - uH));
      else if (vY >= uE) c = mix(uFog, uHor, (vY - uE) / max(uH - uE, 1e-4));
      else { c = uFog; a = smoothstep(0., 1., (vY - uF) / max(uE - uF, 1e-4)); }
      gl_FragColor = vec4(c, a);
    }` })));
// where the horizon and the far edge of the ground fall on the screen, from MapLibre's own camera
function placeSky() {
  const t = map.transform, p = map.getPitch() * Math.PI / 180, H = t.height;
  if (p < .5 || !H) return false;
  const f = t.cameraToCenterDistance, cy = H / 2 + t.centerOffset.y, hc = f * Math.cos(p);
  const yH = cy - f / Math.tan(p);                                                    // the true horizon (px from the top)
  const s = (t.farZ - hc * Math.cos(p)) / Math.sin(p), yv = s * Math.cos(p) - hc * Math.sin(p);
  const yE = cy - f * yv / t.farZ, yF = yE + Math.max(24, H * .06);                   // the far edge, then the haze's end
  if (yF <= 0) return false;
  const ndc = y => 1 - 2 * y / H;
  SKYU.uH.value = ndc(yH); SKYU.uE.value = ndc(Math.max(yE, yH + 1)); SKYU.uF.value = ndc(yF);
  return true;
}

/* ---------------- the map ---------------- */
// the same view as the 3D page's whole-campus camera: centre of the plot, looking along its yaw (plot -> compass bearing)
const ISO = { yaw: -35, pitch: 40, ...((CITY.cameras || {}).iso || {}) };
const look = (() => { const t = ISO.yaw * Math.PI / 180, dx = -Math.cos(t), dy = -Math.sin(t);
  return Math.atan2(dx * Math.cos(ROT) - dy * Math.sin(ROT), dx * Math.sin(ROT) + dy * Math.cos(ROT)) * 180 / Math.PI; })();
const HOME = { center: toLngLat([ISO.x || 0, ISO.y || 0]), zoom: 15.9, pitch: 90 - 40, bearing: 0 };   // north up (the 3D page's own turn would be `look`)
const map = new maplibregl.Map({ container: 'map', style: 'https://tiles.openfreemap.org/styles/liberty', ...HOME, maxPitch: 85, maxZoom: 23.5, antialias: true,   // tilt past ~72° and the sky shows above the horizon
  attributionControl: { compact: true, customAttribution: '圖標 <a href="https://www.tdri.org.tw/zh-TW/design-resource/CNS16282" target="_blank" rel="noopener">台灣設計研究院</a> CC BY 4.0' } });
window.__map = map;
window.__world = { toLngLat, toPlot, partAt: (x, y) => partAt(x, y), get moveMode() { return moveMode; }, get parts() { return PARTS.size; }, WORLD, STATE, U, get triangles() { return triangles; }, get queue() { return queue.length; }, get tileBuildings() { return tileBuildings; }, get landmarks() { return LM_COUNT; }, pickAt: (x, y) => pickAt(x, y), ray: () => ray, get camera() { return camera; }, SOLIDS, PICKS };
// the style asks for a few icons its sprite does not have: an empty image each instead of a console warning
map.on('styleimagemissing', e => { if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) }); });
const camera = new THREE.Camera(), inv = new THREE.Matrix4();
map.on('style.load', () => {
  restyle(map); addZones(map); addCentreLines(map); addRoadEdits(); addBusRoutes(); addAreaLabels(); hideTileLabelsOnCampus(); styleReady = true; applyLook(); roadHides(); namesForMode();
  // the map's own 3D blocks give way to ours; its flat footprints stay as a hint until a tile's buildings are drawn
  const bl = map.getStyle().layers.filter(l => l['source-layer'] === 'building'), src = bl[0] && bl[0].source;
  for (const l of bl) if (l.type === 'fill-extrusion') map.setLayoutProperty(l.id, 'visibility', 'none');
  buildPlot();
  // the three.js layer: plot metres -> Mercator
  const base = maplibregl.MercatorCoordinate.fromLngLat([META.lon, META.lat], 0), k = base.meterInMercatorCoordinateUnits();
  const model = new THREE.Matrix4().makeTranslation(base.x, base.y, base.z)
    .multiply(new THREE.Matrix4().makeScale(k, -k, k))          // Mercator y grows to the south
    .multiply(new THREE.Matrix4().makeRotationZ(ROT));           // plot metres -> east/north
  let renderer = null, lastT = 0, simT = 0;
  map.addLayer({
    id: 'pocket-city', type: 'custom', renderingMode: '3d',
    onAdd(m, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    },
    render(gl, matrix) {
      const nowMs = performance.now(), dt = Math.min(.1, (nowMs - (lastT || nowMs)) / 1000); lastT = nowMs; simT += dt;
      moveMovers(dt); moveRain(simT);
      camera.projectionMatrix = new THREE.Matrix4().fromArray(matrix).multiply(model); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      // which way the camera looks, in plot coordinates (for the two-sided faces)
      const b = map.getBearing() * Math.PI / 180, p = map.getPitch() * Math.PI / 180, [vx, vy] = enToPlot(-Math.sin(b) * Math.sin(p), -Math.cos(b) * Math.sin(p));
      U.uView.value.set(vx, vy, Math.cos(p)).normalize();
      if (shadowsDirty) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
      renderer.resetState(); if (placeSky()) renderer.render(SKY, skyCam); renderer.render(WORLD, camera);
      placeBillboards(); placeNpcTags();
    },
  });
  // people, cars and rain move: keep drawing (not when the page is hidden)
  const loop = () => { requestAnimationFrame(loop); if (!document.hidden) map.triggerRepaint(); }; loop();
  // new tiles: draw their buildings, a slice per frame so the map keeps moving
  map.on('idle', () => { if (src) { collectTiles(src); collectTileNames(src); } if (!pumping && queue.length) pump(); });
  map.on('moveend', placeShadows); placeShadows();   // the shadows follow the view (once a move has ended)
  applyState(); fetchWeather(); setInterval(fetchWeather, 10 * 60 * 1000); setInterval(applyState, 60 * 1000);
  map.once('idle', () => { $('loading').hidden = true; });
  if (map.getLayer('area-labels')) map.moveLayer('area-labels');   // the neighbourhoods' names over the 3D buildings (the town's are drawn too)
});

/* ---------------- the development page's move mode: pick a hand-built part, drag it ---------------- */
let moveMode = false, selPart = null, dragFrom = null;
const selBox = new THREE.BoxHelper(new THREE.Object3D(), 0xff6a00);
function partAt(px, py) {   // the hand-built part whose outline (as moved) holds the spot under the pointer; the smallest wins
  const g = groundAt(px, py); if (!g) return null;
  let best = null, ba = Infinity;
  for (const [key, P] of PARTS) { if (!P.fp0) continue;
    const ring = movedRing(P.fp0, P.c, MOVES()[key] || {}, P.ang); if (!inPoly(g, ring)) continue;
    const a = areaOf(ring); if (a < ba) { ba = a; best = key; } }
  return best;
}
function groundAt(px, py) {
  const r = map.getCanvas().getBoundingClientRect(), nx = (px / r.width) * 2 - 1, ny = -(py / r.height) * 2 + 1;
  const a = new THREE.Vector3(nx, ny, -1).applyMatrix4(camera.projectionMatrixInverse), b = new THREE.Vector3(nx, ny, 1).applyMatrix4(camera.projectionMatrixInverse);
  const d = b.sub(a), t = d.z ? -a.z / d.z : -1; return t > 0 ? [a.x + d.x * t, a.y + d.y * t] : null;
}
// trees: the nearest one within 2.5 m of the spot ('tree:<index into SCENE.trees>'), shown by a box round its crown
function treeAt(g) {
  let best = null, bd = 2.5;
  (SCENE.trees || []).forEach((tr, i) => { const m = treeMove(i); if (m.hide) return; const d = Math.hypot(tr[0] + (m.dx || 0) - g[0], tr[1] + (m.dy || 0) - g[1]); if (d < bd) { bd = d; best = 'tree:' + i; } });
  return best;
}
const treeMark = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 9), new THREE.MeshBasicMaterial({ visible: false }));
function treeMarkAt(key) { const i = +key.slice(5), tr = SCENE.trees[i], m = MOVES()[key] || {}; treeMark.position.set(tr[0] + (m.dx || 0), tr[1] + (m.dy || 0), 4.5); treeMark.updateMatrixWorld(); selBox.setFromObject(treeMark); }
function selectPart(key) {
  selPart = key; const P = key && PARTS.get(key), isTree = key && key.startsWith('tree:');
  if (P) selBox.setFromObject(P.group); else if (isTree) treeMarkAt(key);
  if (P || isTree) { if (!selBox.parent) WORLD.add(selBox); } else if (selBox.parent) WORLD.remove(selBox);
  if (window.parent !== window) window.parent.postMessage({ type: 'tku-dev-picked-part', key, name: P ? P.name : isTree ? '樹' : null, tree: !!isTree, move: key ? MOVES()[key] || {} : null }, '*');
}
{
  const cv = map.getCanvasContainer();
  cv.addEventListener('pointerdown', e => {
    if (!moveMode || e.button !== 0) return;
    const r = map.getCanvas().getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g0 = groundAt(x, y);
    const key = partAt(x, y) || (g0 && treeAt(g0));
    if (!key) return;
    if (key !== selPart) selectPart(key);
    const g = groundAt(x, y); if (!g) return;
    const m = MOVES()[key] || {}; dragFrom = { g, m, dx: m.dx || 0, dy: m.dy || 0 };
    map.dragPan.disable(); e.stopPropagation();
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!dragFrom || !selPart) return;
    const r = map.getCanvas().getBoundingClientRect(), g = groundAt(e.clientX - r.left, e.clientY - r.top); if (!g) return;
    EDITS.moves = EDITS.moves || {};
    EDITS.moves[selPart] = { ...dragFrom.m, dx: +(dragFrom.dx + g[0] - dragFrom.g[0]).toFixed(2), dy: +(dragFrom.dy + g[1] - dragFrom.g[1]).toFixed(2) };
    if (selPart.startsWith('tree:')) treeMarkAt(selPart); else { placePart(selPart, true); selBox.setFromObject(PARTS.get(selPart).group); }
  });
  const up = () => { if (!dragFrom) return; dragFrom = null; shadowsDirty = true; if (mode === '2d' || mode === '3d') map.dragPan.enable();   // the shadows redrawn once, where it was let go
    if (selPart && selPart.startsWith('tree:')) rebuildTrees(builtSeason);
    window.parent.postMessage({ type: 'tku-dev-moved', key: selPart, move: MOVES()[selPart] }, '*'); };
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, up);
}

// move mode, 2D: drag an icon to where it should stand; the page saves it as items[<id>].at (plot metres)
let iconDrag = null;
function iconDragStart(e, el) {
  if (!moveMode || mode !== '2d' || e.button !== 0) return;
  const b = BBS.find(q => q.el === el); if (!b) return;
  e.stopPropagation(); e.preventDefault(); el.setPointerCapture(e.pointerId); map.dragPan.disable();
  iconDrag = { b, el };
  el.onpointermove = ev => { if (!iconDrag) return; const r = map.getCanvas().getBoundingClientRect(), g = groundAt(ev.clientX - r.left, ev.clientY - r.top); if (g) iconDrag.b.at = g; };
  el.onpointerup = el.onpointercancel = () => { if (!iconDrag) return; const { b: bb } = iconDrag; iconDrag = null; el.onpointermove = null; map.dragPan.enable();
    const at = bb.at.map(v => +v.toFixed(2)); EDITS.items[bb.it.id] = { ...(EDITS.items[bb.it.id] || {}), at };
    window.parent.postMessage({ type: 'tku-dev-icon-moved', id: bb.it.id, at }, '*'); };
}

let npcMode = false, npcSel = null, npcDraw = null;
// point mode (the default for drawing a route): each tap adds a corner, straight lines between; the page finishes it
// point mode (the default): the page keeps the route being made, a loop of points [{ x, y, dwell, rev }] (the first is the
// start and the end, a stop; dwell > 0: a stop; rev: the leg into this point is driven in reverse) and sends it here to
// be shown: green start, orange stops, small corners, legs in reverse in red, the closing leg back to the start dashed
let npcPoint = true, npcPendN = 0, npcPendObj = null, npcPendPts = [], npcPendClosed = false;   // closed: the user has tapped the start again
function legColour(pts, k) {   // the leg from point k to k+1: reverse (yellow), out to the turn (red), back (blue)
  if (pts[(k + 1) % pts.length].rev) return 0xf2b705;
  let t = pts.findIndex(p => p.turn); if (t <= 0) { let bd = -1; pts.forEach((p, i) => { const d = Math.hypot(p.x - pts[0].x, p.y - pts[0].y); if (d > bd) { bd = d; t = i; } }); }
  return k < t ? 0xd23a2a : 0x2f6fd1;
}
function npcPendShow(pts = []) {
  npcPendN = pts.length; npcPendPts = pts;
  if (npcPendObj) { WORLD.remove(npcPendObj); disposeObj(npcPendObj); npcPendObj = null; }
  if (!pts.length) return;
  const g = new THREE.Group(), z = .08;   // on the ground (drawn over everything), so where it shows is where a tap finds it
  for (let k = 0; k < pts.length - (npcPendClosed ? 0 : 1) && pts.length > 1; k++) {   // the leg back to the start only once the user has joined it
    const a = pts[k], b = pts[(k + 1) % pts.length], closing = false;
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a.x, a.y, z), new THREE.Vector3(b.x, b.y, z)]);
    const lc = legColour(pts, k), mat = closing ? new THREE.LineDashedMaterial({ color: lc, dashSize: 1.2, gapSize: .8, depthTest: false }) : new THREE.LineBasicMaterial({ color: lc, depthTest: false });
    const l = new THREE.Line(geo, mat); if (closing) l.computeLineDistances(); l.renderOrder = 5; g.add(l);
  }
  pts.forEach((p, i) => { const col = i === 0 ? 0x2f9e57 : p.dwell > 0 ? 0xff6a00 : 0xffffff, r = i === 0 ? 1.1 : p.dwell > 0 ? .85 : .45;
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: col, depthTest: false })); m.position.set(p.x, p.y, z + .05); m.renderOrder = 6; g.add(m);
    const o = new THREE.Mesh(new THREE.RingGeometry(r, r + .15, 20), new THREE.MeshBasicMaterial({ color: 0x3a2a20, depthTest: false })); o.position.set(p.x, p.y, z + .06); o.renderOrder = 6; g.add(o); });
  g.traverse(o => o.frustumCulled = false); npcPendObj = g; WORLD.add(g);
}
{
  const cv = map.getCanvasContainer(), ground = e => { const r = map.getCanvas().getBoundingClientRect(); return groundAt(e.clientX - r.left, e.clientY - r.top); };
  cv.addEventListener('pointerdown', e => {
    if (!npcMode || !npcSel || npcPoint || e.button !== 0) return;
    const g = ground(e); if (!g || npcAt(g)) return;
    npcDraw = { pts: [g], x0: e.clientX, y0: e.clientY, line: null }; map.dragPan.disable(); e.stopPropagation();
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!npcDraw) return; const g = ground(e); if (!g) return;
    const l = npcDraw.pts[npcDraw.pts.length - 1]; if (Math.hypot(g[0] - l[0], g[1] - l[1]) < 2) return; npcDraw.pts.push(g);
    if (npcDraw.line) { WORLD.remove(npcDraw.line); disposeObj(npcDraw.line); }
    npcDraw.line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(npcDraw.pts.map(p => new THREE.Vector3(p[0], p[1], .5))), new THREE.LineBasicMaterial({ color: 0xff6a00, depthTest: false }));
    npcDraw.line.renderOrder = 5; npcDraw.line.frustumCulled = false; WORLD.add(npcDraw.line);
  });
  const up = e => {
    if (!npcDraw) return; const d = npcDraw; npcDraw = null; map.dragPan.enable(); if (d.line) { WORLD.remove(d.line); disposeObj(d.line); }
    if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10 || !npcSel) return;   // a tap: handled by the click
    const line = d.pts.filter((p, i) => i === 0 || i === d.pts.length - 1 || i % 2 === 0).map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]);   // as drawn (the user: anywhere, not only on roads)
    if (line.length < 2) return;
    window.parent.postMessage({ type: 'tku-dev-npc-drawn', id: npcSel.id, line }, '*');
    npcDrawnClick = performance.now();
  };
  for (const t of ['pointerup', 'pointercancel', 'mouseup']) addEventListener(t, up, true);   // on the window: the release may land off the canvas
}
let npcDrawnClick = 0;
// point mode: a corner already placed can be dragged to a new spot (the page keeps the list: tku-dev-npc-ptmove)
{
  const cv = map.getCanvasContainer(); let drag = null;
  const ground = e => { const r = map.getCanvas().getBoundingClientRect(); return groundAt(e.clientX - r.left, e.clientY - r.top); };
  // what is under the pointer: the nearest corner within reach (18 px, or its dot's size when zoomed in), else the nearest
  // leg within 12 px of its line anywhere along it (a short leg too); a corner wins over a leg it touches
  // what is under the pointer, all on the ground in plot metres, as three.js draws the dots and lines (MapLibre's own
  // projection is a metre or more off from them on this plot, so a tap on a dot missed it): the nearest corner within
  // reach (18 px, or its dot when zoomed in; less on a short leg, so the leg keeps its middle), else the nearest leg
  // within 16 px of its line anywhere along it
  const hitAt = e => {
    const r = map.getCanvas().getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, P = npcPendPts;
    const g = groundAt(x, y); if (!g) return null;
    const perPx = Math.max(...[[16, 0], [-16, 0], [0, 16], [0, -16]].map(([ox, oy]) => { const q = groundAt(x + ox, y + oy); return q ? Math.hypot(q[0] - g[0], q[1] - g[1]) : 0; })) / 16;   // metres per pixel here (the most, as seen tilted)
    if (!perPx) return null;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    let ci = -1, cd = Infinity;
    P.forEach((q, i) => { const d = Math.hypot(q.x - g[0], q.y - g[1]), nb = Math.min(dist(q, P[(i + 1) % P.length]) || Infinity, dist(q, P[(i - 1 + P.length) % P.length]) || Infinity);
      const reach = Math.max(6 * perPx, Math.min(Math.max(18 * perPx, (i === 0 ? 1.1 : q.dwell > 0 ? .85 : .45) + 6 * perPx), nb * .4));
      if (d < reach && d < cd) { cd = d; ci = i; } });
    if (ci >= 0) return { i: ci };
    let li = -1, ld = 16 * perPx;
    for (let k = 0; k < P.length - (npcPendClosed ? 0 : 1) && P.length > 1; k++) { const A = P[k], B = P[(k + 1) % P.length], dx = B.x - A.x, dy = B.y - A.y, L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((g[0] - A.x) * dx + (g[1] - A.y) * dy) / L2)), d = Math.hypot(g[0] - A.x - dx * t, g[1] - A.y - dy * t); if (d < ld) { ld = d; li = k; } }
    return li >= 0 ? { leg: li } : null;
  };
  cv.addEventListener('pointerdown', e => {
    if (!npcMode || !npcPoint || !npcPendPts.length || !npcSel || e.button !== 0) return;
    const h = hitAt(e); if (!h) return;
    drag = { ...h, x0: e.clientX, y0: e.clientY, moved: false }; map.dragPan.disable(); e.stopPropagation(); e.preventDefault();
  }, true);
  addEventListener('pointermove', e => {
    if (!drag) return; if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) drag.moved = true; if (!drag.moved || drag.leg != null) return;   // a hand that shakes a little is still a tap
    const g = ground(e); if (!g) return;
    const pts = npcPendPts.map((p, i) => i === drag.i ? { ...p, x: +g[0].toFixed(1), y: +g[1].toFixed(1) } : p); npcPendShow(pts);
  }, true);
  const up = () => { if (!drag) return; const d = drag; drag = null; map.dragPan.enable(); npcDrawnClick = performance.now();   // no new corner from this tap
    if (!npcSel) return;
    if (d.leg != null) { if (!d.moved) window.parent.postMessage({ type: 'tku-dev-npc-legtoggle', id: npcSel.id, k: d.leg }, '*'); return; }   // a tap on a leg: reverse or not
    if (d.moved) { const p = npcPendPts[d.i]; window.parent.postMessage({ type: 'tku-dev-npc-ptmove', id: npcSel.id, i: d.i, at: [p.x, p.y] }, '*'); }
    else window.parent.postMessage({ type: 'tku-dev-npc-pttoggle', id: npcSel.id, i: d.i }, '*'); };   // a tap on a corner: stop or not
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up, true);
}
function npcSelect(a) {
  if (npcSel) npcSel.frozen = false;
  if (a && npcPoint) a.frozen = true;   // it stops where it is while its route is drawn: that spot is the start
  npcSel = a; const old = WORLD.getObjectByName('npc-mark'); if (old) { WORLD.remove(old); disposeObj(old); }
  if (a) { const m = new THREE.Mesh(new THREE.RingGeometry(a.kind === 'ped' ? .8 : a.kind === 'bus' ? 6.5 : 3.2, (a.kind === 'ped' ? .8 : a.kind === 'bus' ? 6.5 : 3.2) + .35, 32), new THREE.MeshBasicMaterial({ color: 0xff6a00 }));
    m.name = 'npc-mark'; m.position.z = .15; WORLD.add(m); npcMark = m; }
  window.parent.postMessage({ type: 'tku-dev-npc-picked', ...(a ? npcInfo(a) : { id: null }) }, '*');
}
let npcMark = null;

/* ---------------- a tap on a building flies to it ---------------- */
const ray = new THREE.Raycaster(), HIT = new THREE.Vector3(); ray.layers.enableAll();   // the batched parts sit on layer 1
// the building or landmark under a spot: when several hold it, the smallest (a statue in front of a hall: 旅者 stands
// inside 松濤2館's outline, and a tap on her flew to the hall)
// left out of the campus list (hidden on the development page): no icon, and a tap on it does nothing (the user)
const hiddenPick = P => CATALOG.some(c => c.fps && c.name === P.name && placeOf(c).hidden);
const buildingAt = (x, y, z = 0) => { let best = null, ba = Infinity;   // z: how high the tap met it (a flat place cannot be hit high up)
  for (let i = PICKS.length - 1; i >= 0; i--) { const P = PICKS[i], fp = P.fps.find(q => inPoly([x, y], q)); if (!fp || hiddenPick(P) || z > (P.h || 0) + 1.5) continue;
    if (openHall && P.name === openHall) continue;   // opened: its walls hidden, nothing to tap
    const a = areaOf(fp); if (a < ba) { ba = a; best = P; } }
  return best; };
// a tap on a landmark left out of the list that has a listed place of its own inside it (松濤2館 · 文錙藝術中心 is hidden;
// 松濤2館 and 文錙藝術中心 are listed as places): the listed place nearest the tap stands in for it
function standIn(x, y, z = 0) {
  const H = PICKS.filter(P => hiddenPick(P) && P.fps.some(fp => inPoly([x, y], fp)) && z <= (P.h || 0) + 1.5); if (!H.length) return null;
  // the part tapped (its smallest outline holding the spot); a listed place whose icon stands in that part comes first,
  // else the nearest one round about
  const fps = H.flatMap(P => P.fps.filter(fp => inPoly([x, y], fp))), part = fps.reduce((m, fp) => !m || areaOf(fp) < areaOf(m) ? fp : m, null);
  // a listed area holding the spot comes first (水舞廣場 under the hidden 景觀噴泉): the smallest one
  let area = null, aa = Infinity;
  for (const it of CATALOG) { if (!it.fps || it.group === 'road' || placeOf(it).hidden) continue; const fp = it.fps.find(q => inPoly([x, y], q)); if (fp && areaOf(fp) < aa) { aa = areaOf(fp); area = it; } }
  if (area) return { name: placeOf(area).name, fps: area.fps, h: area.h || 0, item: area };
  let best = null, bd = Infinity;
  for (const it of CATALOG) { if (it.fps || it.group === 'road') continue; const pl = placeOf(it); if (pl.hidden) continue;
    const at = pl.at || it.at; if (!at || !(H.some(P => P.fps.some(fp => inPoly(at, fp))) || Math.hypot(at[0] - x, at[1] - y) < 25)) continue;
    const d = Math.hypot(at[0] - x, at[1] - y) - (part && inPoly(at, part) ? 1000 : 0); if (d < bd) { bd = d; best = { name: pl.name, at, h: Math.min(12, H[0].h || 4), item: it }; } }
  return best;
}
// a pick on the campus: its middle (of all its outlines) inside the campus; buildings beyond are only the town around it
const pickOnCampus = g => { const pts = g.fps ? g.fps.flat() : [g.at]; return inPoly(pts.reduce((s2, p) => [s2[0] + p[0] / pts.length, s2[1] + p[1] / pts.length], [0, 0]), CAMPUS); };
function pickAt(px, py) {
  const r = map.getCanvas().getBoundingClientRect(), nx = (px / r.width) * 2 - 1, ny = -(py / r.height) * 2 + 1;
  // un-project through the map's matrix: the ray in plot metres
  const a = new THREE.Vector3(nx, ny, -1).applyMatrix4(camera.projectionMatrixInverse), b = new THREE.Vector3(nx, ny, 1).applyMatrix4(camera.projectionMatrixInverse);
  ray.set(a, b.sub(a).normalize());
  const o = ray.ray.origin, d = ray.ray.direction, t = d.z ? -o.z / d.z : -1;   // flat landmarks (the track, the plazas): where the tap meets the ground
  const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const hits = ray.intersectObjects(SOLIDS, false).filter(h => shown(h.object)).slice(0, 8);
  // a small thing (a statue, a booth) where the tap meets the ground, close to the first thing the ray hits: that one, not
  // the hall just behind it (旅者 stands against 松濤2館's glass front)
  if (t > 0 && hits.length) { const gx = o.x + d.x * t, gy = o.y + d.y * t, small = buildingAt(gx, gy), fp = small && small.fps.find(q => inPoly([gx, gy], q));
    if (fp && areaOf(fp) < 80 && hits[0].point.distanceTo(new THREE.Vector3(gx, gy, 0)) < Math.max(6, (small.h || 0) * 2)) { pickAt.at = [gx, gy]; return small; } }
  for (const h of hits) {
    HIT.copy(h.point).addScaledVector(ray.ray.direction, .6);   // a little way in, so a hit on a wall falls inside the outline
    const g = buildingAt(HIT.x, HIT.y, h.point.z) || standIn(HIT.x, HIT.y, h.point.z); if (g) { pickAt.at = [HIT.x, HIT.y]; return g; }
  }
  pickAt.at = t > 0 ? [o.x + d.x * t, o.y + d.y * t] : null;   // where it was hit: which part of a landmark of many parts
  return t > 0 ? buildingAt(o.x + d.x * t, o.y + d.y * t) || standIn(o.x + d.x * t, o.y + d.y * t) : null;
}
// a direction in plot coordinates as a compass bearing for the map (plot -> east/north, then clockwise from north)
const plotBearing = (dx, dy) => Math.atan2(dx * Math.cos(ROT) - dy * Math.sin(ROT), dx * Math.sin(ROT) + dy * Math.cos(ROT)) * 180 / Math.PI;
// a landmark's own view (work/city.json views): the one whose label is its name (a trailing 一帶 aside), or that lists it
// in `for`, else one aimed inside its outline. Names must match whole: 教育館 is not 視聽教育館's.
function viewFor(g) {
  const V = CITY.views || [], n = String(g.name || '').replace(/ w\d+$/, '').trim(), label = s => String(s || '').replace(/一帶$/, '').trim();
  if (n) { const v = V.find(v => label(v.label) === n) || V.find(v => (v.for || []).includes(n)); if (v) return v; }
  return V.find(v => g.fps && g.fps.some(fp => inPoly([v.camera.x, v.camera.y], fp))) || null;
}
// the side a building or place is seen from when it has no view of its own: the nearest road or footpath (where its
// entrance most likely is); returns the direction to look, from that side toward it, or null if no road is near
function roadSide(x, y) {
  let best = null, bd = 120;
  for (const r of SCENE.routes || []) { const q = r.p;
    for (let i = 0; i < q.length - 1; i++) {
      const a = q[i], b = q[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(x - px, y - py);
      if (d < bd && d > .5) { bd = d; best = [x - px, y - py]; }
    } }
  return best;
}
// what a fly-to frames of a building or group: its biggest part and the parts close to it, linked within 40 m (the six
// 宮燈教室 wings together; of 操場與球場, spread over the campus, the track and what stands by it)
/* ---------------- shops inside buildings (landmarks/18-shops.js): a card lists them; a shop opens its building ---------------- */
const SHOP_LIST = typeof SHOPS !== 'undefined' ? SHOPS : [];
let openHall = null;
function openInterior(hall, shop = null) {   // hall: a building's name, its walls hidden and its floor shown; null closes it
  // shop.only: hide just that part of it (one wing of 宮燈教室); an interior with a room id shows only for that room
  openHall = hall; const only = shop && shop.only, room = shop && shop.id;
  for (const [, P] of PARTS) { if (P.interior) P.group.visible = P.interior === hall && (!P.room || P.room === room); else { const base = P.name.replace(/ w\d+$/, ''); if (SHOP_LIST.some(s => s.building === base)) P.group.visible = base !== hall || (!!only && P.name !== only); } }
  shadowsDirty = true; rebatch('halls');
}
/* ---------------- the building in view: its name on the title card, its places' icons in 2D ----------------
   A building or landmark picked (3D: flown to; 2D: its icon or outline tapped) becomes the current one: the title card
   shows its name over the time and weather, and a short list of the places inside it (the shops and places whose spot
   lies inside its outline); in 2D those places' icons show only while it is the current one. A tap on empty ground or
   the card's 返回 goes back to the campus. */
let curHall = null;
const PLACES_INSIDE_ON_PICK = false;   // true: in 2D a place inside a building shows its icon only once that building is picked
const isPlaceIn = (b, hall) => !b.it.fps && b.building && b.building.name === hall;   // an icon of a place inside that building
let hallPick = null, curPlace = null;   // the building or landmark picked (to come back to), the place inside it picked
function setHall(name, pick = null) {
  if ((name || null) !== curHall) curPlace = null;
  hallPick = name ? pick || (name === curHall ? hallPick : null) : null;
  if ((name || null) !== curHall && openHall) openInterior(null);   // another building, or none: the opened one closes
  curHall = name || null;
  const bar = document.querySelector('.bar'), title = bar && bar.querySelector('b'), list = $('hallplaces'), back = $('hallback');
  if (!title) return;
  // the name as set in the campus list (the development page): a landmark or building renamed there shows that name
  const own = curHall && CATALOG.find(c => c.fps && c.name === curHall);
  title.textContent = curHall ? (own ? placeOf(own).name : curHall) : '淡江大學';
  // the places inside: a button each (2D: its icon opens with its full name; 3D: the view goes over it)
  const seen = new Set(); let places = curHall ? BBS.filter(b => isPlaceIn(b, curHall) && !seen.has(b.name) && seen.add(b.name)) : [];
  if (curHall && !places.length) { const self = BBS.find(b => !b.it.fps && b.name === curHall), sh = self && shopOf(self); if (sh && !sh.outside) places = [self]; }   // a place on its own with a room drawn inside: its own button opens it
  list.innerHTML = ''; for (const b of places) { const el = document.createElement('button'); el.type = 'button'; el.textContent = b.name; el.onclick = e => { e.stopPropagation(); goPlace(b, el); }; list.appendChild(el); }
  list.hidden = !places.length; back.hidden = !curHall;
  placeBillboards.last = null;   // the icons: placed again
}
// a place with a counter drawn inside (landmarks/18-shops.js, matched by name or by its spot): opening it hides the
// building's walls and shows that floor
const shopOf = b => { const at = b.it.at || b.at, near = s => at ? Math.hypot(s.at[0] - at[0], s.at[1] - at[1]) : Infinity;   // by name close by (there are many 全家), or by its spot
  return SHOP_LIST.find(s => (s.name.replace(/\s/g, '') === String(b.name).replace(/\s/g, '') && near(s) < 15) || near(s) < 4); };
function goPlace(b, el) {
  $('hallplaces').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === el)); curPlace = b;
  const shop = shopOf(b); openInterior(shop && !shop.outside ? shop.building : null, shop);   // a shopfront outside: nothing to open
  // its own view, set on the development page like a building's (work/places.json views, by its name in the map data)
  const key = b.it.name, cv = EDITS.views && EDITS.views[key];
  if (window.parent !== window) window.parent.postMessage({ type: 'tku-dev-flew', name: key, own: !!cv }, '*');
  if (cv) { if (bbOpen !== b) openIcon(b); map.flyTo({ center: toLngLat(cv.c), zoom: cv.z, bearing: cv.b, pitch: cv.p, padding: NO_PAD, duration: 1100 }); return; }
  if (shop) {   // the counter: close, from the corridor side, tilted (in 2D too: the floor seen from above)
    if (bbOpen !== b) openIcon(b);
    const d = shop.look || (shop.face ? [-shop.face[0], -shop.face[1]] : roadSide(shop.at[0], shop.at[1]));   // from its front, looking in (or the way set for it)
    // a room up in the building: the map centres on the ground, so the centre moves past it along the view by its height
    // times the tilt's tangent, which puts the room itself in the middle of the screen
    const pitch = mode === '2d' ? 0 : shop.pitch || (shop.outside ? 62 : 55), base = shop.front || shop.at, dl = d ? Math.hypot(d[0], d[1]) || 1 : 1;
    const lift = shop.z && d ? shop.z * Math.tan(pitch * Math.PI / 180) : 0, ctr = d ? [base[0] + d[0] / dl * lift, base[1] + d[1] / dl * lift] : base;
    map.flyTo({ center: toLngLat(ctr), zoom: shop.zoom || (shop.outside ? 20.3 : shop.z ? 20.3 : 20.6), pitch,   // outside: from high enough to see over what stands before it (文學館)
      bearing: mode === '2d' ? map.getBearing() : d ? plotBearing(d[0], d[1]) : map.getBearing(), padding: NO_PAD, duration: 1000 });
    return;
  }
  if (mode === '2d') { if (bbOpen !== b) openIcon(b); map.flyTo({ center: toLngLat(b.at), zoom: Math.max(map.getZoom(), FLY_ZOOM), bearing: map.getBearing(), pitch: 0, padding: NO_PAD, duration: 900 }); return; }
  map.flyTo({ center: toLngLat(b.at), zoom: 18.6, pitch: 45, duration: 900 });   // nothing drawn inside: the building around it, not its wall up close
}
// back, by steps (the user): from a place inside a building, back to the building (its room closed, the view on the
// building again); from a building, back to the campus (the view stays where it is). A tap on empty ground does the same.
function goBack() {
  if (curPlace) {
    curPlace = null; openInterior(null); openIcon(null);
    $('hallplaces').querySelectorAll('button').forEach(x => x.classList.remove('on'));
    if (hallPick) { const g = hallPick; if (mode === '2d') { const b = BBS.find(q => q.building === g && q.it.fps) || BBS.find(q => q.it.fps && q.it.name === g.name);
      if (b) { focusIcon(b); map.flyTo({ center: toLngLat(b.at), zoom: FLY_ZOOM, bearing: map.getBearing(), pitch: 0, padding: NO_PAD, duration: 900 }); } } else flyTo(g); }
    return;
  }
  const was = curHall; openIcon(null); setHall(null);
  if (was) { const v = freeView || HOME;   // back on the campus: where the user had moved the map before picking (the user); the whole campus if never moved
    map.flyTo({ ...v, ...(mode === '2d' ? { pitch: 0 } : v.mode === '2d' ? { pitch: HOME.pitch } : {}), padding: NO_PAD, duration: 1000 }); }
}
// the view the user last left the map at with nothing picked: where 'back' returns to
let freeView = null;
map.on('moveend', () => { if (!curHall) freeView = { center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), mode }; });
{ const back = $('hallback'); if (back) back.onclick = e => { e.stopPropagation(); goBack(); }; }
function framedParts(g, seed = null, link = 40) {   // seed: start from that part (the one tapped), linking parts closer than `link` m
  if (!g.fps || g.fps.length < 2) return g.fps || null;
  const box = fp => { const xs = fp.map(p => p[0]), ys = fp.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const gap = (a, b) => Math.max(0, a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);
  const parts = g.fps.map(fp => ({ fp, box: box(fp), area: areaOf(fp) })), big = parts.reduce((m, p) => p.area > m.area ? p : m);
  const keep = [seed ? parts.find(p => p.fp === seed) || big : big];
  for (let grew = true; grew;) { grew = false; for (const p of parts) if (!keep.includes(p) && keep.some(k => gap(k.box, p.box) < link)) { keep.push(p); grew = true; } }
  return keep.map(p => p.fp);
}
// fly to a building or place, turned to face its front (a landmark's own view if it has one, else from the nearest road).
// The distance follows its size: it fills about 55% of the screen's shorter side, between FLY_ZOOM_MIN (big ones: the
// track, the library) and FLY_ZOOM_MAX (a statue, a booth). If a building in front would hide it from that side, the next
// side that shows it is taken (45°, 90°, 135° either way, then from behind). It sits a little below the middle, clear of
// the title card.
const FLY_ZOOM = 18.2, FLY_ZOOM_MIN = 16.9, FLY_ZOOM_MAX = 19.6;
// a view set on the development page (work/places.json views, by name): { c: [x, y], z, b, p }, the camera as it was
const viewKey = g => String(g.name || '').replace(/ w\d+$/, '').trim();
function flyTo(g) {
  setHall(viewKey(g).replace(/・\d+$/, ''), g);   // the title card: this building
  const key = viewKey(g), cv = key && EDITS.views && EDITS.views[key];
  if (window.parent !== window) window.parent.postMessage({ type: 'tku-dev-flew', name: key, own: !!cv }, '*');
  if (cv) return map.flyTo({ center: toLngLat(cv.c), zoom: cv.z, bearing: cv.b, pitch: cv.p, offset: [0, 0], duration: 1100 });
  const parts = framedParts(g), pts = parts ? parts.flat() : [g.at], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, h = g.h || 0;
  const r = map.getCanvas().getBoundingClientRect();
  const span = Math.max(14, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), h * 1.4);
  const zoom = Math.max(FLY_ZOOM_MIN, Math.min(FLY_ZOOM_MAX, Math.log2(40075016.686 * Math.cos(META.lat * Math.PI / 180) * .55 * Math.min(r.width, r.height) / (512 * span))));
  let bearing = map.getBearing(), pitch = Math.max(40, Math.min(62, 62 - h * .5));
  const v = viewFor(g);
  if (v) { const t = v.camera.yaw * Math.PI / 180; bearing = plotBearing(-Math.cos(t), -Math.sin(t)); pitch = Math.max(30, Math.min(70, 90 - v.camera.pitch)); }
  else { const d = roadSide(x, y); if (d) bearing = plotBearing(d[0], d[1]); }
  // the way from the spot up to the camera for a bearing (the camera looks along the bearing, so it stands opposite)
  const toCamera = b => { const br = b * Math.PI / 180, el = (90 - pitch) * Math.PI / 180, [px, py] = enToPlot(-Math.sin(br), -Math.cos(br));
    return [px * Math.cos(el), py * Math.cos(el), Math.sin(el)]; };
  const spot = [x, y, (g.fps ? h : 0) + 1];   // the top of a building (or just above a place on the ground)
  if (!OCC.grid.size) buildOccluders();
  for (const turn of [0, 45, -45, 90, -90, 135, -135, 180]) if (!occluded(spot[0], spot[1], spot[2], toCamera(bearing + turn))) { bearing += turn; break; }
  map.flyTo({ center: toLngLat([x, y]), zoom, bearing, pitch, offset: [0, Math.round(r.height * .06)], duration: 1100 });
}
// the development page's road mode: a tap picks the road under it (a tile feature of the transportation layer), drawn
// over in orange; its width is set on the page
let roadMode = false;
const MPP = z => 40075016.686 * Math.cos(META.lat * Math.PI / 180) / (512 * 2 ** z);   // metres per screen pixel at zoom z
const metresWide = (get, extra = 0) => ['interpolate', ['exponential', 2], ['zoom'], 10, ['+', ['/', get, MPP(10)], extra], 24, ['+', ['/', get, MPP(24)], extra]];
// roads set wider on the development page (work/places.json roads: { <key>: { w: metres, lines: [[[x, y] …] …], name } }):
// drawn over the map's own road in its colours, at that width in metres. Only the piece of road joined to where it was
// tapped: a tile feature's id is shared by roads that do not meet, so the piece is kept as its own lines.
// the lines of a piece joined end to end into runs; each run can be made longer or shorter at either end (r.a at its
// start, r.b at its end, in metres: more than 0 carries it on straight, less than 0 cuts it back)
function roadRuns(lines) {
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5, runs = lines.map(l => l.slice());
  for (let joined = true; joined;) { joined = false;
    for (let i = 0; i < runs.length && !joined; i++) for (let j = 0; j < runs.length && !joined; j++) { if (i === j) continue;
      const A = runs[i], B = runs[j];
      if (near(A[A.length - 1], B[0])) runs[i] = A.concat(B.slice(1));
      else if (near(A[A.length - 1], B[B.length - 1])) runs[i] = A.concat(B.slice(0, -1).reverse());
      else continue;
      runs.splice(j, 1); joined = true; } }
  return runs;
}
function stretchRun(l, a, b) {
  const cut = (p, d) => {   // d > 0: on past the first point, straight; d < 0: that far in from it
    if (d > 0) { const u = [p[0][0] - p[1][0], p[0][1] - p[1][1]], n = Math.hypot(u[0], u[1]) || 1; return [[p[0][0] + u[0] / n * d, p[0][1] + u[1] / n * d], ...p]; }
    let left = -d, q = p.slice();
    while (q.length > 2) { const s = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); if (s > left) break; left -= s; q.shift(); }
    const s = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, t = Math.min(.98, left / s);
    q[0] = [q[0][0] + (q[1][0] - q[0][0]) * t, q[0][1] + (q[1][1] - q[0][1]) * t]; return q;
  };
  let q = a ? cut(l, a) : l; if (b) q = cut(q.slice().reverse(), b).reverse(); return q;
}
// each run's ends (r.ends[i] = { a, b }; an older edit kept one a and b for all); r.cap: 'butt' (flat, the default) or 'round'
const roadEnds = (r, n) => Array.from({ length: n }, (_, i) => (r && r.ends && r.ends[i]) || { a: +(r && r.a) || 0, b: +(r && r.b) || 0 });
const roadIsPath = r => /path|foot|pedestrian|steps|cycle|track/.test((r && r.cls) || '');
function roadEditsData() {
  const F = [];
  for (const [k, r] of Object.entries((EDITS && EDITS.roads) || {})) if (r && r.lines && r.w > 0) {
    const runs = roadRuns(r.lines), E = roadEnds(r, runs.length), props = { key: k, w: r.w, path: roadIsPath(r), round: r.cap === 'round' };
    runs.forEach((l, n) => F.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: stretchRun(l, +E[n].a || 0, +E[n].b || 0).map(toLngLat) } }));
    if (r.hide && r.others) for (const l of r.others) F.push({ type: 'Feature', properties: { key: k + ':other', w: r.ow || 3, path: props.path, round: true }, geometry: { type: 'LineString', coordinates: l.map(toLngLat) } });
  }
  return { type: 'FeatureCollection', features: F };
}
const ROAD_EDIT_FILLS = [];   // the layers a tap can find a road already set on
function addRoadEdits() {
  const before = map.getStyle().layers.find(l => /^bridge_/.test(l.id) || l.type === 'symbol');
  map.addSource('road-edits', { type: 'geojson', data: roadEditsData() });
  // in the look's own road colours (applyLook sets them): a road with its edge, a footpath in the path colour; the ends
  // flat or round as set (line-cap cannot change feature by feature: a layer for each); every edge below every road
  const isP = ['==', ['get', 'path'], true], capOf = c => c === 'round' ? ['==', ['get', 'round'], true] : ['!=', ['get', 'round'], true];
  // a footpath goes in just over the map's own footpaths, below its roads (as the map has it); a road over the roads
  const L0 = map.getStyle().layers, lastPath = L0.map((l, i) => isPath(l) && !/tunnel|bridge/.test(l.id) ? i : -1).reduce((m, i) => Math.max(m, i), -1);
  const overPaths = lastPath >= 0 && L0[lastPath + 1] ? L0[lastPath + 1].id : before && before.id;
  const add = (id, cap, filter, colour, extra, under = before && before.id) => { map.addLayer({ id, type: 'line', source: 'road-edits', filter: ['all', capOf(cap), filter], layout: { 'line-cap': cap, 'line-join': 'round' },
    paint: { 'line-color': colour, 'line-width': metresWide(['get', 'w'], extra) } }, under); PAINTS.push([id, 'line-color', colour, true]); };
  for (const cap of ['butt', 'round']) add('road-edits-edge-' + cap, cap, ['!', isP], ROAD_EDGE, 1.5);
  for (const cap of ['butt', 'round']) { add('road-edits-' + cap, cap, ['!', isP], ROAD, 0); add('road-edits-path-' + cap, cap, isP, ROAD, 0, overPaths); ROAD_EDIT_FILLS.push('road-edits-' + cap, 'road-edits-path-' + cap); }
  map.addSource('road-pick', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'road-pick', type: 'line', source: 'road-pick', filter: ['==', ['geometry-type'], 'LineString'], layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#ff6a00', 'line-opacity': .55, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 14, 3, 20, 16] } }, before && before.id);
  map.addLayer({ id: 'road-pick-ends', type: 'circle', source: 'road-pick', filter: ['==', ['geometry-type'], 'Point'],   // the ends to drag: start green, the other end orange; other runs' starts grey
    paint: { 'circle-radius': ['match', ['get', 'end'], 'other', 5, 8], 'circle-color': ['match', ['get', 'end'], 'start', '#2f9e57', 'end', '#e3731f', '#9a9a9a'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
}
// the bus routes (BUS_ROUTES, from OpenStreetMap by tools/bus_routes.py): each way of each route a line, the two ways of
// a route side by side, its stops as dots. Hidden until the development page turns a route on (tku-dev-bus).
const BUS_COLOURS = { '756': '#2f6fd1', '紅27': '#e3731f', '紅28': '#c8352c' };
function addBusRoutes() {
  const R = typeof BUS_ROUTES !== 'undefined' ? BUS_ROUTES : []; if (!R.length) return;
  const F = [];
  R.forEach(r => { const back = /返程|回程/.test(r.name) ? 1 : 0, colour = BUS_COLOURS[r.ref] || '#555';
    if (r.line.length > 1) F.push({ type: 'Feature', properties: { ref: r.ref, back, colour }, geometry: { type: 'LineString', coordinates: r.line } });
    for (const st of r.stops || []) F.push({ type: 'Feature', properties: { ref: r.ref, colour, stop: true }, geometry: { type: 'Point', coordinates: st.at } }); });
  const before = map.getStyle().layers.find(l => l.type === 'symbol');
  map.addSource('bus-routes', { type: 'geojson', data: { type: 'FeatureCollection', features: F } });
  const none = ['in', ['get', 'ref'], ['literal', []]];
  map.addLayer({ id: 'bus-routes', type: 'line', source: 'bus-routes', filter: ['all', ['==', ['geometry-type'], 'LineString'], none], layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': ['get', 'colour'], 'line-opacity': .85, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 18, 5], 'line-offset': ['interpolate', ['linear'], ['zoom'], 12, ['*', ['-', ['get', 'back'], .5], 3], 18, ['*', ['-', ['get', 'back'], .5], 8]] } }, before && before.id);
  map.addLayer({ id: 'bus-stops', type: 'circle', source: 'bus-routes', filter: ['all', ['==', ['geometry-type'], 'Point'], none],
    paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 2.5, 18, 6], 'circle-color': '#fff', 'circle-stroke-color': ['get', 'colour'], 'circle-stroke-width': 2 } });
}
function showBusRoutes(refs) {
  if (!map.getLayer('bus-routes')) return;
  const f = ['in', ['get', 'ref'], ['literal', refs || []]];
  map.setFilter('bus-routes', ['all', ['==', ['geometry-type'], 'LineString'], f]); map.setFilter('bus-stops', ['all', ['==', ['geometry-type'], 'Point'], f]);
}
function drawRoadEdits() { const s = map.getSource('road-edits'); if (s) s.setData(roadEditsData()); roadHides(); roadShow(); }
// a road set to hide the map's own: its tile feature id gets the state { hide: true }; the map's road layers read it as
// opacity 0 (applyLook). The id is shared by roads that do not meet: those are drawn again from r.others.
let roadHidden = new Set();
function roadHides() {
  const src = (map.getStyle().layers.find(l => l['source-layer'] === 'transportation') || {}).source; if (!src) return;
  const now = new Set(Object.entries((EDITS && EDITS.roads) || {}).filter(([, r]) => r && r.hide).map(([k]) => +String(k).split('@')[0]).filter(Number.isFinite));
  for (const id of roadHidden) if (!now.has(id)) map.setFeatureState({ source: src, sourceLayer: 'transportation', id }, { hide: false });
  for (const id of now) map.setFeatureState({ source: src, sourceLayer: 'transportation', id }, { hide: true });
  roadHidden = now;
}
const hideable = v => { const h = ['boolean', ['feature-state', 'hide'], false];   // an opacity, 0 where the road is hidden
  return Array.isArray(v) && v[0] === 'interpolate' ? v.map((x, i) => i >= 4 && i % 2 === 0 ? ['case', h, 0, x] : x) : ['case', h, 0, v == null ? 1 : v]; };
// the road being set on the development page: { key, lines, run } (run: which of its runs the page's sliders and the
// orange and green ends belong to)
let roadCur = null, roadDragT = 0;
function roadHandles() {
  if (!roadCur) return [];
  const runs = roadRuns(roadCur.lines), E = roadEnds(EDITS.roads && EDITS.roads[roadCur.key], runs.length);
  return runs.map((l, n) => ({ n, line: l, cur: stretchRun(l, +E[n].a || 0, +E[n].b || 0) }));
}
function roadShow() {
  const s = map.getSource('road-pick'); if (!s) return;
  const pt = (q, end) => ({ type: 'Feature', properties: { end }, geometry: { type: 'Point', coordinates: toLngLat(q) } });
  s.setData({ type: 'FeatureCollection', features: roadHandles().flatMap(h => [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: h.cur.map(toLngLat) } },
    ...(h.n === roadCur.run ? [pt(h.cur[0], 'start'), pt(h.cur[h.cur.length - 1], 'end')] : [pt(h.cur[0], 'other')])]) });
}
// dragging an end: past the end, straight on (longer); back along the road, shorter
{
  const cv = map.getCanvasContainer(); let drag = null;
  const px = q => { const r = map.project(toLngLat(q)); return [r.x, r.y]; };
  cv.addEventListener('pointerdown', e => {
    if (!roadMode || !roadCur || e.button !== 0) return;
    const r = map.getCanvas().getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const h = roadHandles().find(h => h.n === roadCur.run); if (!h) return;
    const ends = [['a', h.cur[0]], ['b', h.cur[h.cur.length - 1]]].map(([w, q]) => [w, Math.hypot(px(q)[0] - x, px(q)[1] - y)]).sort((u, v) => u[1] - v[1]);
    if (ends[0][1] > 16) return;
    drag = { which: ends[0][0], line: ends[0][0] === 'a' ? h.line : h.line.slice().reverse(), run: h.n }; map.dragPan.disable(); e.stopPropagation(); e.preventDefault();
  }, true);
  const value = (g, p) => {   // how far past (more than 0) or back along (less than 0) the line's first point the pointer is
    const u = [p[0][0] - p[1][0], p[0][1] - p[1][1]], n = Math.hypot(u[0], u[1]) || 1, d = ((g[0] - p[0][0]) * u[0] + (g[1] - p[0][1]) * u[1]) / n;
    if (d >= 0) return d;
    let run = 0, best = 0, bd = Infinity, total = 0;
    for (let k = 0; k < p.length - 1; k++) { const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((g[0] - a[0]) * dx + (g[1] - a[1]) * dy) / (L * L)));
      const dd = Math.hypot(g[0] - a[0] - dx * t, g[1] - a[1] - dy * t); if (dd < bd) { bd = dd; best = run + L * t; } run += L; total = run; }
    return -Math.min(best, total - 1);
  };
  addEventListener('pointermove', e => {
    if (!drag) return; const r = map.getCanvas().getBoundingClientRect(), g = groundAt(e.clientX - r.left, e.clientY - r.top); if (!g) return;
    window.parent.postMessage({ type: 'tku-dev-road-end', key: roadCur.key, run: drag.run, which: drag.which, v: +value(g, drag.line).toFixed(1) }, '*');
  }, true);
  const up = () => { if (!drag) return; drag = null; map.dragPan.enable(); roadDragT = performance.now(); window.parent.postMessage({ type: 'tku-dev-road-end', key: roadCur && roadCur.key, final: true }, '*'); };
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up, true);
}
// the lines of tile features with this id, joined where their ends meet (within 1.5 m); the group that passes nearest the tap
function roadPiece(src, id, tap) {
  const parts = [];
  for (const f of map.querySourceFeatures(src, { sourceLayer: 'transportation', filter: ['==', ['id'], id] })) {
    const g = f.geometry, L = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    for (const l of L) if (l.length > 1) parts.push(l.map(p => toPlot(p)).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]));
  }
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5, ends = l => [l[0], l[l.length - 1]];
  const grp = parts.map((_, i) => i), find = i => grp[i] === i ? i : (grp[i] = find(grp[i]));
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++)
    if (ends(parts[i]).some(a => parts[j].some(b => near(a, b))) || ends(parts[j]).some(a => parts[i].some(b => near(a, b)))) grp[find(i)] = find(j);
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };
  let best = -1, bd = Infinity;
  parts.forEach((l, i) => { for (let k = 0; k < l.length - 1; k++) { const d = segD(tap, l[k], l[k + 1]); if (d < bd) { bd = d; best = i; } } });
  roadPiece.others = [];
  if (best < 0) return [];
  const g0 = find(best), once = () => { const seen = new Set(); return l => { const k = l.map(p => p.join()).join(';'); if (seen.has(k)) return false; seen.add(k); return true; }; };   // tiles repeat a road along their edges: one copy of each line
  roadPiece.others = parts.filter((_, i) => find(i) !== g0).filter(once());   // roads that share its id but do not meet it
  return parts.filter((_, i) => find(i) === g0).filter(once());
}
const ROAD_W = { motorway: 14, trunk: 12, primary: 11, secondary: 9, tertiary: 8, minor: 6, service: 4, track: 3, path: 2.2 };
map.on('click', e => {
  if (mode === 'walk') return;   // walking: a tap only looks around
  { const f = mode === '2d' && map.getLayer('area-labels') && map.queryRenderedFeatures([[e.point.x - 8, e.point.y - 8], [e.point.x + 8, e.point.y + 8]], { layers: ['area-labels'] })[0];
    if (f) { const a = AREAS.find(q => q.name === f.properties.name); if (a) { openIcon(null); setHall(null); map.flyTo({ center: toLngLat(a.at), zoom: 17.4, bearing: map.getBearing(), pitch: 0, padding: NO_PAD, duration: 900 }); toast(a.name + '：' + a.note); return; } } }   // a neighbourhood's name
  if (roadMode) {
    if (performance.now() - roadDragT < 400) return;   // the end of a drag, not a tap
    const box = [[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], tap = groundAt(e.point.x, e.point.y);
    const hit = map.queryRenderedFeatures(box), own = hit.find(q => ROAD_EDIT_FILLS.includes(q.layer.id));   // a road already set: pick it again
    if (own) { const k = own.properties.key, r = EDITS.roads[k]; roadCur = { key: k, lines: r.lines, run: 0 }; roadShow();
      window.parent.postMessage({ type: 'tku-dev-road-picked', key: k, name: r.name || '', cls: r.cls || '', w: r.w, lines: r.lines, runs: roadRuns(r.lines).length }, '*'); return; }
    const f = hit.find(q => q.sourceLayer === 'transportation' && q.id != null && !/rail/.test(q.layer.id));
    if (f && tap) { const lines = roadPiece(f.source, f.id, tap), nm = map.querySourceFeatures(f.source, { sourceLayer: 'transportation_name', filter: ['==', ['id'], f.id] })[0];
      const cls = f.properties.subclass || f.properties.class || '', c = lines[0] && lines[0][Math.floor(lines[0].length / 2)];
      const key = f.id + '@' + (c ? c.map(v => Math.round(v)).join(',') : '0');
      roadCur = { key, lines, run: 0 }; roadShow();
      window.parent.postMessage({ type: 'tku-dev-road-picked', key, name: (nm && nm.properties.name) || '', cls, w: ROAD_W[f.properties.class] || 5, lines, others: roadPiece.others, ow: ROAD_W[f.properties.class] || 5, runs: roadRuns(lines).length }, '*'); }
    else { roadCur = null; roadShow(); window.parent.postMessage({ type: 'tku-dev-road-picked', key: null }, '*'); }
    return;
  }
  if (npcMode) {   // NPC mode: a tap on a person or vehicle picks it; with one picked, a tap elsewhere adds a stop to its route
    if (performance.now() - npcDrawnClick < 400) return;   // the end of a drawn line, not a tap
    const g = groundAt(e.point.x, e.point.y); if (!g) return; const a = npcAt(g);
    if (a && !(npcPoint && npcPendN)) npcSelect(a);
    else if (npcSel && npcPoint) window.parent.postMessage({ type: 'tku-dev-npc-pt', id: npcSel.id, at: [+g[0].toFixed(1), +g[1].toFixed(1)] }, '*');   // corners and legs: their own pointer handler
    else if (npcSel) window.parent.postMessage({ type: 'tku-dev-npc-addstop', id: npcSel.id, at: [+g[0].toFixed(1), +g[1].toFixed(1)] }, '*');
    return;
  }
  if (moveMode) { const g = groundAt(e.point.x, e.point.y); if (!partAt(e.point.x, e.point.y) && !(g && treeAt(g))) selectPart(null); return; } if (pickMe) return pickedMe(e.lngLat); const g = pickAt(e.point.x, e.point.y); if (g && pickOnCampus(g)) goTo(g); else goBack(); });   // off the campus: nothing to fly to (the user)
// fly to an entry of the campus list: a landmark or building fills the view; a place inside a building flies to that
// building; anything else (a statue, a fountain) to its spot. No name tag: the billboard over it already names it.
// 2D: straight over an icon, north kept where it is (no turn, no tilt), and its name shows
function focusIcon(b) {
  if (bbOpen !== b) openIcon(b);
  setHall(b.building ? viewKey(b.building) : b.name, b.building || null);   // a place on its own: its own name on the card
  map.flyTo({ center: toLngLat(b.at), zoom: Math.max(map.getZoom(), FLY_ZOOM), bearing: map.getBearing(), pitch: 0, padding: NO_PAD, duration: 900 });
}
function flyToEntry(it) {
  if (mode === 'walk') setMode('3d');
  if (mode === '2d') { const b = BBS.find(q => q.it.id === it.id); return b ? focusIcon(b) : map.flyTo({ center: toLngLat(it.at || centreOf(it)), zoom: Math.max(map.getZoom(), FLY_ZOOM), duration: 900 }); }
  if (it.fps) return flyTo(it);
  const b = buildingAt(it.at[0], it.at[1]);
  if (b) return flyTo(b);
  flyTo({ name: it.name, at: it.at, h: 2 });
}
// a tap on a building, by the view: 2D goes over its icon and shows its name; 3D flies to its front
const centreOf = g => { const pts = g.fps ? g.fps.flat() : [g.at], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
function goTo(g) {
  if (mode !== '2d') {
    // a landmark of many parts spread out (操場與球場: the track, and courts all over the campus): the part tapped and those
    // right beside it (a row of courts), from its own side, not the landmark's own view of its biggest part
    const at = pickAt.at;
    if (g.fps && g.fps.length > 1 && at && framedParts(g).length < g.fps.length) {   // only when its parts lie apart (one building of two wings flies as one)
      const d = fp => inPoly(at, fp) ? 0 : Math.min(...fp.map(p => Math.hypot(p[0] - at[0], p[1] - at[1])));
      const seed = g.fps.reduce((m, fp) => d(fp) < d(m) ? fp : m);
      // the landmark's own view (set on the development page, or in work/city.json) looks at one part: only that part and
      // those beside it fly there; the biggest part when it has no view
      const own = (EDITS.views || {})[viewKey(g)], cv = own ? own.c : (viewFor(g) || {}).camera, hp = cv && (Array.isArray(cv) ? cv : [cv.x, cv.y]);
      const dh = fp => hp ? (inPoly(hp, fp) ? 0 : Math.min(...fp.map(p => Math.hypot(p[0] - hp[0], p[1] - hp[1])))) : -areaOf(fp);
      const home = g.fps.reduce((m, fp) => dh(fp) < dh(m) ? fp : m);
      if (seed !== home) return flyTo({ name: `${g.name}・${g.fps.indexOf(seed) + 1}`, fps: framedParts({ fps: g.fps.filter(fp => fp !== home) }, seed, 6), h: 3 });   // the courts beside it, not the track   // its own name: a view can be set for it on the development page
    }
    return flyTo(g);
  }
  const b = g.item ? BBS.find(q => q.it === g.item) : BBS.find(q => q.building && (q.building === g || (g.name && q.building.name === g.name)));
  if (b) return focusIcon(b);
  goBack();   // a building with no icon of its own (off campus): as a tap on empty ground
}

/* ---------------- the views (2D, 3D), the compass, where you are ----------------
   One round button switches between them.
   3D (as the page opens): the map as it always was, the whole campus at first; drag to move, the right mouse button or two
   fingers to turn and tilt, a tap on a building flies to its front (flyTo). No names.
   2D: straight down (the tilt is locked at 0); drag to move, turn with two fingers or the right mouse button; the campus
   icons and the road names show, a tap on one goes over it and shows its name.
   Where you are: the phone's own place is not asked for (for now). The development page can set one (位置模擬); the
   find-me button goes there, or back to the whole campus while there is none. */
const ME_ZOOM = 17.8, NO_PAD = { top: 0, bottom: 0, left: 0, right: 0 };
let mode = '3d', meFake = false, pickMe = false, me = null, toastT = 0;
const toast = msg => { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3500); };
// the blue dot, lying on the ground, with a ring for how sure the place is (its accuracy, in metres)
const meEl = document.createElement('div'); meEl.className = 'me'; meEl.innerHTML = '<i class="acc"></i><i class="dot"></i>';
const meMarker = new maplibregl.Marker({ element: meEl, pitchAlignment: 'map', rotationAlignment: 'map' });
function sizeMe() {
  if (!me) return;
  const mpp = 40075016.686 * Math.cos(me.ll[1] * Math.PI / 180) / (512 * 2 ** map.getZoom());
  meEl.firstChild.style.width = meEl.firstChild.style.height = Math.min(600, Math.max(18, 2 * me.acc / mpp)).toFixed(0) + 'px';
}
map.on('zoom', sizeMe);
function setMe(ll, acc) {
  const first = !me, p = toPlot(ll);
  me = { ll, p, acc: acc || 10, inside: inPoly(p, CAMPUS) };
  meMarker.setLngLat(ll); if (first) meMarker.addTo(map); sizeMe();
}
// the find-me button: to your place, kept turned as it is (2D straight down); with no place, the whole campus
function goToMe() {
  if (mode === 'walk') { if (me) { walkEye = freeSpot(me.p); placeEye(); } return; }
  if (me) return map.flyTo({ center: me.ll, zoom: Math.max(map.getZoom(), ME_ZOOM), ...(mode === '2d' ? { pitch: 0 } : {}), duration: 900 });
  map.flyTo({ ...HOME, ...(mode === '2d' ? { pitch: 0, bearing: map.getBearing() } : {}), duration: 900 });
}
const MODES = ['3d', '2d'], MODE_NAME = { '2d': '2D 平面', '3d': '3D 立體' };
function setMode(m, first) {   // first: as the page opens
  const was = mode; mode = m; document.body.dataset.mode = m;
  $('walk').dataset.on = m === 'walk' ? '1' : '';
  if (m === 'walk') return startWalk();
  const btn = $('mode'); btn.dataset.m = m; btn.title = `視角：${MODE_NAME[m]}（點一下切換）`; btn.setAttribute('aria-label', btn.title);
  if (was === 'walk') { stopWalk(); if (m === '3d') { namesForMode(); toast(MODE_NAME[m]); map.easeTo({ center: toLngLat(walkEye), zoom: 18.6, pitch: HOME.pitch, bearing: walkBr, padding: NO_PAD, duration: 900 }); return; } }
  map.dragPan.enable(); map.doubleClickZoom.enable(); map.scrollZoom.enable(); map.touchZoomRotate.enable(); map.keyboard.enable(); map.dragRotate.enable();
  if (m === '2d') {
    map.touchPitch.disable();
    map.easeTo({ pitch: 0, padding: NO_PAD, duration: first ? 0 : 700 });
    map.once('moveend', () => { if (mode === '2d') map.setMaxPitch(0); });
  } else {
    map.touchPitch.enable(); map.setMaxPitch(85); openIcon(null);
    if (!first) map.easeTo({ pitch: HOME.pitch, padding: NO_PAD, duration: 700 });
  }
  namesForMode();
  if (!first) toast(MODE_NAME[m]);
}
// the development page can pretend you are somewhere: { type: 'tku-dev-me', on, ll: [lng, lat], acc } puts you there,
// { pick: true } makes the next tap on the map the place (sent back as { type: 'tku-dev-me-picked', ll }), and
// { on: false } takes it away
function fakeMe(ll, acc) { meFake = true; setMe(ll, acc); goToMe(); }
function pickedMe(ll) {
  pickMe = false; map.getCanvas().style.cursor = '';
  const at = [+ll.lng.toFixed(6), +ll.lat.toFixed(6)];
  fakeMe(at, me ? me.acc : 10);
  window.parent.postMessage({ type: 'tku-dev-me-picked', ll: at }, '*');
}
addEventListener('message', e => {
  const d = e.data; if (!d || d.type !== 'tku-dev-me') return;
  if (d.pick) { pickMe = true; map.getCanvas().style.cursor = 'crosshair'; return; }
  if (d.on === false) { meFake = false; me = null; meMarker.remove(); return; }
  let ll = d.ll;
  if (!ll && d.name) { const it = CATALOG.find(c => c.name === d.name); if (it) ll = toLngLat(centreOf(it)).map(v => +v.toFixed(6)); }
  if (!ll) return;
  fakeMe(ll, d.acc);
  if (!d.ll) window.parent.postMessage({ type: 'tku-dev-me-picked', ll }, '*');   // a place by name: its spot goes back to the page
});
// the development page's walking stick: { type: 'tku-dev-walk', x, y }, each from -1 to 1 (y ahead, x to the right of
// where the view looks), walks the pretend place at up to WALK metres a second, the map's middle with it.
// The place goes back to the page now and then.
const WALK = 2.2;
let walk = [0, 0], walkT = 0, walkSent = 0;
addEventListener('message', e => {
  const d = e.data; if (!d || d.type !== 'tku-dev-walk') return;
  walk = [Math.max(-1, Math.min(1, +d.x || 0)), Math.max(-1, Math.min(1, +d.y || 0))];
  if ((walk[0] || walk[1]) && !me) { meFake = true; setMe(map.getCenter().toArray(), 10); }   // start from the middle of the view
});
(function walkStep(now) {
  requestAnimationFrame(walkStep);
  const dt = Math.min(.1, (now - (walkT || now)) / 1000); walkT = now;
  if ((!walk[0] && !walk[1]) || !me) return;
  const br = map.getBearing() * Math.PI / 180, [fx, fy] = enToPlot(Math.sin(br), Math.cos(br)), [rx, ry] = enToPlot(Math.cos(br), -Math.sin(br));
  const k = WALK * dt, p = [me.p[0] + (fx * walk[1] + rx * walk[0]) * k, me.p[1] + (fy * walk[1] + ry * walk[0]) * k], ll = toLngLat(p);
  setMe(ll, me.acc); map.jumpTo({ center: ll });
  if (now - walkSent > 400) { walkSent = now; window.parent.postMessage({ type: 'tku-dev-me-picked', ll: ll.map(v => +v.toFixed(6)) }, '*'); }
})(0);
/* 步行 (walk): a third view beside 3D and 2D, as if walking the campus at eye height. MapLibre's camera always looks at a
   point on the ground and tilts at most 85°, so the eye is put EYE metres up by choosing the zoom, and the point it
   looks at lies EYE·tan(tilt) ahead. Drag to look around (left and right, a little up and down); walk with the stick
   at the bottom left, or W A S D / the arrow keys (Q E or ← → to turn, Shift to hurry). Buildings stop you (OSM
   outlines; a building with a walk-through, WALK_SOLID, by its ground-floor halves); taps do nothing while walking. */
const EYE = 1.6, WALK_V = 2.6, RUN_V = 6, TURN_V = 70, WALK_HANDLERS = ['dragPan', 'dragRotate', 'scrollZoom', 'touchZoomRotate', 'touchPitch', 'keyboard', 'doubleClickZoom'];
let walkEye = [0, 0], walkBr = 0, walkPitch = 84, walkMove = [0, 0], walkRun = false, walkT0 = 0, WALL_CACHE = null;
const walkKeys = new Set();
function solids() {
  if (WALL_CACHE) return WALL_CACHE;
  const over = typeof WALK_SOLID === 'object' ? WALK_SOLID : {};
  WALL_CACHE = [];
  for (const b of SCENE.buildings) {
    if (!b.ring || b.ring.length < 3 || (b.min || 0) > 2) continue;   // up on stilts or a roof over a walk: walk under it
    for (const r of over[b.id] || [b.ring]) { const xs = r.map(p => p[0]), ys = r.map(p => p[1]); WALL_CACHE.push({ r, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }); }
  }
  return WALL_CACHE;
}
const solidAt = p => solids().some(o => p[0] > o.x0 - .3 && p[0] < o.x1 + .3 && p[1] > o.y0 - .3 && p[1] < o.y1 + .3
  && [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([dx, dy]) => inPoly([p[0] + dx, p[1] + dy], o.r)));
function freeSpot(p) {   // the nearest spot outside every building
  if (!solidAt(p)) return p;
  for (let r = 1; r < 40; r += 1) for (let k = 0; k < 16; k++) { const q = [p[0] + r * Math.cos(k * Math.PI / 8), p[1] + r * Math.sin(k * Math.PI / 8)]; if (!solidAt(q)) return q; }
  return p;
}
function placeEye() {
  const H = map.getCanvas().clientHeight || 600, c2c = (map.transform && map.transform.cameraToCenterDistance) || 1.5 * H;
  const lat = toLngLat(walkEye)[1], C = 40075016.686 * Math.cos(lat * Math.PI / 180) * c2c / (512 * EYE);
  const lo = Math.acos(Math.min(1, 2 ** 24 / C)) * 180 / Math.PI + .5;   // the lowest tilt the deepest zoom allows
  walkPitch = Math.max(lo, Math.min(85, walkPitch));
  const pr = walkPitch * Math.PI / 180, z = Math.log2(C * Math.cos(pr)), ahead = EYE * Math.tan(pr);
  const br = walkBr * Math.PI / 180, f = enToPlot(Math.sin(br), Math.cos(br));
  map.jumpTo({ center: toLngLat([walkEye[0] + f[0] * ahead, walkEye[1] + f[1] * ahead]), zoom: z, pitch: walkPitch, bearing: walkBr, padding: NO_PAD });
}
function startWalk() {
  for (const h of WALK_HANDLERS) map[h].disable();
  openIcon(null); setHall(null); namesForMode();
  map.setMaxZoom(24); map.setMaxPitch(85);
  walkEye = freeSpot(toPlot(map.getCenter().toArray()));
  walkBr = map.getBearing(); walkPitch = 84; walkMove = [0, 0]; walkKeys.clear();
  placeEye(); toast('步行：拖曳畫面看四周，用左下搖桿或 W A S D 走路');
}
function stopWalk() { walkKeys.clear(); walkMove = [0, 0]; joyKnob.style.transform = ''; map.setMaxZoom(23.5); for (const h of WALK_HANDLERS) map[h].enable(); }
// drag on the map to look around
{ let drag = null; const cv = map.getCanvasContainer();
  cv.addEventListener('pointerdown', e => { if (mode !== 'walk') return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (mode !== 'walk' || !drag || e.pointerId !== drag.id) return;
    walkBr -= (e.clientX - drag.x) * .25; walkPitch += (e.clientY - drag.y) * .12; drag.x = e.clientX; drag.y = e.clientY; placeEye(); });
  const up = e => { if (drag && e.pointerId === drag.id) drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (mode === 'walk') e.preventDefault(); }, { passive: false }); }
// the stick
const joy = $('joy'), joyKnob = joy.firstElementChild;
{ let id = null; const R = 40;
  const at = e => { const b = joy.getBoundingClientRect(); let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2); const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`; walkMove = [dx / R, -dy / R]; walkRun = Math.hypot(dx, dy) > R * .95; };
  joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); at(e); e.stopPropagation(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === id) at(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; walkMove = [0, 0]; walkRun = false; joyKnob.style.transform = ''; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end); }
// the keys
const WALK_KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => { if (mode !== 'walk' || !WALK_KEYS[e.code] || (e.target.closest && e.target.closest('input, textarea'))) return; walkKeys.add(WALK_KEYS[e.code]); e.preventDefault(); });
addEventListener('keyup', e => { if (WALK_KEYS[e.code]) walkKeys.delete(WALK_KEYS[e.code]); });
addEventListener('blur', () => walkKeys.clear());
(function walkLoop(now) {
  requestAnimationFrame(walkLoop);
  const dt = Math.min(.1, (now - (walkT0 || now)) / 1000); walkT0 = now;
  if (mode !== 'walk') return;
  const K = walkKeys, mv = [walkMove[0] + (K.has('r') ? 1 : 0) - (K.has('l') ? 1 : 0), walkMove[1] + (K.has('f') ? 1 : 0) - (K.has('b') ? 1 : 0)];
  const turn = (K.has('tr') ? 1 : 0) - (K.has('tl') ? 1 : 0);
  if (!mv[0] && !mv[1] && !turn) return;
  walkBr += turn * TURN_V * dt;
  const l = Math.hypot(mv[0], mv[1]);
  if (l > 0) {
    const v = (walkRun || K.has('run') ? RUN_V : WALK_V) * Math.min(1, l) * dt, br = walkBr * Math.PI / 180;
    const f = enToPlot(Math.sin(br), Math.cos(br)), r = enToPlot(Math.cos(br), -Math.sin(br));
    const d = [(f[0] * mv[1] + r[0] * mv[0]) / l * v, (f[1] * mv[1] + r[1] * mv[0]) / l * v], p = walkEye;
    for (const q of [[p[0] + d[0], p[1] + d[1]], [p[0] + d[0], p[1]], [p[0], p[1] + d[1]]]) if (!solidAt(q)) { walkEye = q; break; }   // slide along a wall
  }
  placeEye();
})(0);
$('mode').onclick = () => setMode(mode === 'walk' ? '3d' : MODES[(MODES.indexOf(mode) + 1) % MODES.length]);
$('walk').onclick = () => setMode(mode === 'walk' ? '3d' : 'walk');
if (window.parent === window) $('walk').hidden = true;   // 步行 only on the development page (the site and the app leave it out)
$('locate').onclick = goToMe;
// the compass: points north; a tap turns north up again
const needle = $('compass').firstElementChild;
const turnNeedle = () => { needle.style.transform = `rotate(${-map.getBearing()}deg)`; };
map.on('rotate', turnNeedle); turnNeedle();
$('compass').onclick = () => { if (mode === 'walk') { walkBr = 0; placeEye(); } else map.easeTo({ bearing: 0, duration: 600 }); };
setMode('3d', true);
})();
