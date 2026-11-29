/* Tamkang University, Tamsui campus: 宮燈教室 and 宮燈大道.
   宮燈教室 (built 1954, the first campus buildings): single-storey halls with red walls and green-grey tiled 歇山 roofs
   (a gable set on a hipped skirt), vermilion columns along both long sides, painted beams, stone plinth.
   Read from Wikimedia Commons photos by 阿道, Aug 2025 (CC BY-SA 4.0): "Tamkang University Chinese Palace-style
   Classrooms 01-04", "Tamkang University Administration Building 01-02", "Chinese Pavilion and classroom ...",
   "淡江大學宮燈教室柏樹", "Chueh-hsuan Chinese Garden 01-09". 淡江時報 528期: 宮殿紅牆綠瓦, 覺軒 仿上海豫園.
   Footprints from OpenStreetMap; heights, column spacing and lantern positions are read by eye (illustrative). */

/* One palace-style hall: plinth, red body set back behind a colonnade on both long sides, 歇山 roof.
   Returns a part {fp, z1, svg} built at draw time. */
function palaceHall(c, ax, L, W, o = {}) {
  const base = o.base ?? .55, wallTop = base + (o.wall ?? 3.9), p = o.pitch ?? 30, ver = o.veranda ?? 1.8;
  const tp = Math.tan(p * Math.PI / 180), outer = frame(c, ax, L, W);
  const Wg = W * .5, Lg = L - (W - Wg), zg = wallTop + (W - Wg) / 2 * tp, ridgeZ = wallTop + W / 2 * tp;
  const svg = () => {
    let s = block(frame(c, ax, L + .9, W + .9).ring, 0, base, { facade: 'plain', wall: PLINTH, top: PLINTH_TOP, shop: 'none' }).draw();
    const body = block(frame(c, ax, L - .3, W - 2 * ver).ring, base, wallTop,
      { facade: o.facade || 'temple', wall: RED_WALL, top: RED_WALL, shop: 'none', bay: 3.2, floor: wallTop - base, frame: '#5a3a2e', trim: BEAM });
    // colonnades: the side facing the reader goes after the body
    const sides = [-1, 1].map(sg => {
      const t = sg * (W / 2 - .35), n = [outer.nx[0] * sg, outer.nx[1] * sg, 0];
      let cols = '';
      const nCol = Math.max(2, Math.round((L - .8) / 3.3));
      for (let k = 0; k <= nCol; k++) { const sx = -L / 2 + .4 + (L - .8) * k / nCol, q = outer.P(sx, t); cols += stick([q[0], q[1], base], [q[0], q[1], wallTop], .19, COLUMN); }
      const a = outer.P(-L / 2 + .2, t), b = outer.P(L / 2 - .2, t);
      cols += edge([a[0], a[1], wallTop - .25], [b[0], b[1], wallTop - .25], BEAM, .45) + edge([a[0], a[1], wallTop - .02], [b[0], b[1], wallTop - .02], COLUMN, .2);
      return { near: vis(n), cols };
    });
    s += sides.filter(x => !x.near).map(x => x.cols).join('') + body.draw() + sides.filter(x => x.near).map(x => x.cols).join('');
    const roofC = { roofColour: ROOF, roofTex: 'kawara', ridgeCap: .3 };
    s += roofOver({ c, ax, L, W }, wallTop, { ...roofC, roof: 'hipped', pitch: p, eaves: 1.05 })();
    s += roofOver({ c, ax, L: Lg, W: Wg }, zg, { ...roofC, roof: 'gabled', pitch: p, eaves: .25, wall: GABLE })();
    return s;
  };
  return { fp: frame(c, ax, L + 2, W + 2).ring, z1: ridgeZ, svg };
}

// a 宮燈教室 wing straight from its OSM outline (rectangular): long axis along the outline's obb
function wing(id) {
  const b = findBuilding(id); if (!b) return null;
  const { c, ax, L, W } = b.obb, part = palaceHall(c, ax, L, W);
  return obj(ccw(b.ring), part.z1, () => part.svg());
}

/* 行政大樓 (OSM w235418117): two palace halls, north and south, joined by a short covered link, all in the same
   red-wall, green-tile style (Commons photos). OSM tags 3 levels; the photographed front is single-storey and is
   drawn that way. Sub-volumes are read off the OSM outline. */
function adminBuilding() {
  const b = findBuilding('w235418117'); if (!b) return null;
  const AX = gdAx([1, 0]), AY = gdAx([0, 1]);
  const north = palaceHall(gd([56.25, 74.25]), AX, 40.1, 15.4, { veranda: 2.0 });
  const south = palaceHall(gd([55.85, 55.8]), AX, 32.7, 14.4, { veranda: 2.0 });
  const linkC = gd([55.9, 64.9]), link = frame(linkC, AY, 4.2, 11.6);
  const linkPart = { fp: link.ring, z1: 6.5, svg: () =>
    block(link.ring, 0, .55, { facade: 'plain', wall: PLINTH, top: PLINTH_TOP, shop: 'none' }).draw() +
    block(frame(linkC, AY, 4.2, 8.6).ring, .55, 4.2, { facade: 'temple', wall: RED_WALL, top: RED_WALL, shop: 'none', bay: 3 }).draw() +
    roofOver({ c: linkC, ax: AY, L: 4.2, W: 11.6 }, 4.2, { roof: 'gabled', pitch: 28, roofColour: ROOF, roofTex: 'kawara', eaves: .4, wall: GABLE })() };
  return obj(ccw(b.ring), north.z1, () => planOrder([south, linkPart, north].map(p => ({ fp: p.fp, z1: p.z1, svg: p.svg() }))));
}

/* 覺軒 (OSM w294124216): the hall of the Chinese garden, rebuilt from former 宮燈教室 rooms with tall glazed doors;
   淡江時報 528期 calls it 仿上海豫園. Walls follow the OSM outline; one 歇山 roof over its oriented box. */
function chuehHsuan() {
  const b = findBuilding('w294124216'); if (!b) return null;
  const ring = ccw(b.ring), { c, ax, L, W } = b.obb, tp = Math.tan(30 * Math.PI / 180), wallTop = 4.4;
  const Wg = W * .45, Lg = L - (W - Wg), zg = wallTop + (W - Wg) / 2 * tp;
  return obj(ring, wallTop + W / 2 * tp, () =>
    block(ring, 0, .45, { facade: 'plain', wall: PLINTH, top: PLINTH_TOP, shop: 'none' }).draw() +
    block(ring, .45, wallTop, { facade: 'temple', wall: RED_WALL, top: RED_WALL, shop: 'none', bay: 2.6, floor: 3.9 }).draw() +
    roofOver({ c, ax, L: L - 1, W: W - 1 }, wallTop, { roof: 'hipped', pitch: 30, roofColour: ROOF, roofTex: 'kawara', eaves: 1.0, ridgeCap: .3 })() +
    roofOver({ c, ax, L: Lg - 1, W: Wg }, zg - .3, { roof: 'gabled', pitch: 30, roofColour: ROOF, roofTex: 'kawara', eaves: .2, wall: GABLE, ridgeCap: .3 })());
}

/* 白樓 (OSM w294123966): a street photo the user supplied (Google Street View, viewed only, not stored), taken from the
   cobbled path with the red pavilion to the left: a one-storey white hut under a grey corrugated gable roof, a louvred
   door in the gable end, reached over a timber deck and ramp with railings. The camera stood on its north-east side, so
   the door's gable end is drawn facing north-east (推定); the ridge runs along the main part's long side, and the small
   part to the south-east (from the OSM outline) is a low flat-roofed lean-to (推定). */
function whiteHall() {
  const b = findBuilding('w294123966'); if (!b) return null;
  const ring = ccw(b.ring), { c, ax } = b.obb, P = frame(c, ax, 1, 1).P, nx = [-ax[1], ax[0]], H = 3.4, WALL = '#f2f0ea', TIMBER = '#b0855a';
  const main = ccw([P(-7.9, -7.8), P(3.1, -7.8), P(3.1, 7.8), P(-7.9, 7.8)]), annex = ccw([P(3.1, -5.1), P(7.9, -5.1), P(7.9, -.5), P(3.1, -.5)]);
  const at = (s, t, z) => { const q = P(s, t); return [q[0], q[1], z]; };
  return obj(ring, 6.5, () => {
    let s = block(main, 0, H, { facade: 'stucco', wall: WALL, top: WALL, shop: 'none', floor: H, bay: 4.5, glass: ['#6d7a7d', '#76858a'], frame: '#e6e3dc' }).draw();
    s += roofOver({ c: P(-2.4, 0), ax: nx, L: 15.6, W: 11 }, H, { roof: 'gabled', pitch: 20, roofColour: '#a7acae', roofTex: 'corrugated', eaves: .45, wall: WALL })();
    s += block(annex, 0, 2.7, { facade: 'plain', wall: WALL, top: '#cfcdc6', shop: 'none' }).draw();
    // the louvred door in the north-east gable end
    s += shape([at(-3.3, 7.83, 0), at(-2.1, 7.83, 0), at(-2.1, 7.83, 2.2), at(-3.3, 7.83, 2.2)], '#b9b29e', .5);
    for (let z = .3; z < 2.1; z += .25) inkLoop([at(-3.25, 7.85, z), at(-2.15, 7.85, z)], '#8d8673', false);
    // the timber deck in front of it, a ramp down to the path, railings
    s += solid(ccw([P(-4.4, 7.9), P(-.6, 7.9), P(-.6, 10.6), P(-4.4, 10.6)]), 0, .4, TIMBER, '#c39a6b');
    s += shape([at(-.6, 9.2, .4), at(3.6, 9.2, 0), at(3.6, 10.6, 0), at(-.6, 10.6, .4)], '#c39a6b', .4);
    s += rail(P(-4.4, 10.6), P(-.6, 10.6), .4, 1.3, '#7a5b3e') + rail(P(-4.4, 7.9), P(-4.4, 10.6), .4, 1.3, '#7a5b3e');
    s += stick(at(-.6, 10.6, 1.3), at(3.6, 10.6, .9), .05, '#7a5b3e') + stick(at(3.6, 10.6, 0), at(3.6, 10.6, .9), .06, '#7a5b3e');
    return s;
  });
}

/* hexagonal pavilions (亭): red columns, a stone floor and a tiled pyramid roof with a finial
   ("Chinese Pavilion and classroom in Tamkang University Tamsui Campus", Commons). */
function pavilion(id) {
  const b = findBuilding(id); if (!b) return null;
  const ring = ccw(b.ring), c = avg(ring.map(p => [p[0], p[1], 0])), cx = c[0], cy = c[1];
  const scale = (r, k) => r.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
  return obj(ring, 6, () => {
    let s = block(scale(ring, .95), 0, .4, { facade: 'plain', wall: PLINTH, top: PLINTH_TOP, shop: 'none' }).draw();
    for (const q of scale(ring, .8)) s += stick([q[0], q[1], .4], [q[0], q[1], 3.0], .15, COLUMN);
    const eave = atZ(scale(ring, 1.22), 2.85);
    s += shape(eave, mix(ROOF, '#2f3530', .3), .5) + peak(scale(ring, 1.22), 2.85, [cx, cy, 5.3], ROOF);
    s += stick([cx, cy, 5.2], [cx, cy, 5.75], .09, '#5a5f58') + ball([cx, cy, 5.8], .14, soft('#5a5f58'), .3);
    return s;
  });
}

/* 宮燈大道 (OSM way named 宮燈大道 runs along y ≈ 36): planted beds on both sides of the central walk, edged with
   azalea hedges (淡江時報 528期: 宮燈道旁 杜鵑正熾, 杜鵑夾道的宮燈道), and white lamp posts each carrying two palace
   lanterns (Commons photos). The beds are the holes OSM leaves in the paved area; their stone kerbs and the number
   and spacing of lanterns are illustrative. */
const findBeds = () => {
  const out = [];
  for (const g of SCENE.paths || []) for (const poly of (Array.isArray(g[0][0][0]) ? g : [g])) for (const r of poly.slice(1)) {
    const o = r.map(gdBack), xs = o.map(p => p[0]), ys = o.map(p => p[1]);   // tested in the old 宮燈 plot frame
    if (Math.min(...ys) > 23 && Math.max(...ys) < 50 && Math.min(...xs) > -100 && Math.max(...xs) < 100 && Math.max(...xs) - Math.min(...xs) > 12) out.push(r);
  }
  return out;
};
const AZALEA = ['#dca0b0', '#d28d9f', '#e5b6c1', '#c97d92'];
function shrink(r, d) {
  const c = avg(r.map(p => [p[0], p[1], 0]));
  return r.map(p => { const dx = c[0] - p[0], dy = c[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * d * 1.41, p[1] + dy / l * d * 1.41]; });
}
function bed(r, i) {
  const ring = ccw(r);
  return obj(ring, 1.2, () => {
    const blooming = SEASON.id === 'spring', hedge = blooming ? AZALEA[i % AZALEA.length] : (SEASON.id === 'monsoon' ? '#6b8c5c' : '#739a5e');
    let s = block(ring, 0, .4, { facade: 'plain', wall: '#a39b8e', top: '#b9b2a5', shop: 'none' }).draw();
    s += block(shrink(ring, .15), .4, 1.05, { facade: 'plain', wall: hedge, top: hedge, shop: 'none', bars: false }).draw();
    s += shape(atZ(shrink(ring, 1.0), 1.06), SEASON.id === 'monsoon' ? '#9fbf84' : '#a9cd88', .4);
    return s;
  });
}
const LANTERN_X = [-61, -50, -39, -28, -18, -8, 2, 13, 24, 34, 44, 55, 66, 77];
const LANTERN_AT = () => LANTERN_X.map(x => gd([x, 36.3]));
// 宮燈 lamp posts (ten photos of 宮燈大道 the user supplied, viewed only, not stored): a tall white post, about 5.5 m, with a
// crossbar near the top carrying a square palace lantern at each end, white panels in a dark frame under a small dark
// cap, a short finial above the bar. The height and the lanterns' size are read against the people in the photos.
function palaceLantern([x, y]) {
  const d = gdAx([1, 0]), n = [-d[1], d[0]];   // the crossbar runs along the avenue
  return obj(frame([x, y], d, 1.8, .6).ring, 6.0, () => {
    const lit = !!SEASON.night, glow = lit ? LIT_LANTERN : LANTERN, FRAME = '#3c3a36';
    let s = lit ? lightPool(x, y, 3.6, '#ffe7a8', .45) : '';
    s += stick([x, y, 0], [x, y, .3], .22, '#b9b3a6') + stick([x, y, .3], [x, y, 5.5], .1, POST);
    s += stick([x - d[0] * .8, y - d[1] * .8, 5.25], [x + d[0] * .8, y + d[1] * .8, 5.25], .06, POST) + stick([x, y, 5.5], [x, y, 5.85], .04, POST) + ball([x, y, 5.9], .08, soft(POST), .3);
    for (const k of [-.75, .75]) {
      const cx = x + d[0] * k, cy = y + d[1] * k, top = 5.2, h = .62, w = .24;
      const sq = (r, z) => [[cx - d[0] * r - n[0] * r, cy - d[1] * r - n[1] * r, z], [cx + d[0] * r - n[0] * r, cy + d[1] * r - n[1] * r, z], [cx + d[0] * r + n[0] * r, cy + d[1] * r + n[1] * r, z], [cx - d[0] * r + n[0] * r, cy - d[1] * r + n[1] * r, z]];
      s += loft(sq(w, top - h), sq(w, top - .08), nn => lit ? glow : tone(nn, soft(glow)));                    // the panels
      for (const p of sq(w + .01, 0)) s += edge([p[0], p[1], top - h], [p[0], p[1], top - .08], FRAME, .06);  // the frame's corners
      s += loft(sq(w + .06, top - .08), sq(.05, top + .1), nn => tone(nn, soft(FRAME))) + shape(sq(w, top - h - .01).reverse(), FRAME, .2);   // cap and base
    }
    return s;
  });
}

/* 覺軒花園 (nine photos the user supplied, viewed only, not stored): around the hall, covered corridors on red columns
   under grey tile roofs with red railings, a red garden wall capped with grey tiles and pierced by a moon gate, a pond
   edged with rocks, big white boulders on the lawn and pines pruned into cloud-like pads. The corridor follows the
   zigzag OSM outline w971535311; the pond, the wall with its moon gate, the boulders and the pines are placed by eye
   (示意): the map has none of them. */
const JX_CORRIDOR = 'w971535311';
function jxCorridor() {
  const b = findBuilding(JX_CORRIDOR); if (!b) return null;
  const ring = ccw(b.ring), c = b.obb.c, H = 2.7;
  return obj(ring, H + 1.2, () => {
    let s = solid(ring, 0, .3, PLINTH, PLINTH_TOP);
    const inner = toward(c, ring, .9);
    for (const p of inner) s += stick([p[0], p[1], .3], [p[0], p[1], H], .14, COLUMN);
    for (let i = 0; i < inner.length; i++) s += rail([...inner[i], 0], [...inner[(i + 1) % inner.length], 0], .3, .85, COLUMN);
    s += solid(toward(c, ring, 1.12), H, H + .25, BEAM, BEAM) + loft(atZ(toward(c, ring, 1.12), H + .25), atZ(toward(c, ring, .55), H + 1.0), n => tone(n, soft(ROOF)));
    return s + shape(atZ(toward(c, ring, .55), H + 1.0), ROOF, .4);
  });
}
function jxGardenBits() {
  const pond = [-138.5, 108], ax = [.7061, -.7081];   // in 覺軒花園's outline (OSM), north of the hall
  const P = (s, t) => [pond[0] + ax[0] * s - ax[1] * t, pond[1] + ax[1] * s + ax[0] * t];
  const outline = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = 1 + .18 * Math.sin(a * 3 + 1); return P(Math.cos(a) * 6.5 * r, Math.sin(a) * 3.8 * r); });
  return obj(polygon(pond[0], pond[1], 9, 10), 3, () => {
    let s = shape(atZ(ccw(outline), .12), '#6f9a94', .4);   // the pond
    outline.forEach((p, i) => { if (i % 2 === 0) s += boulder(p, ax, 1.3, 1.0, .6 + (i % 3) * .2, '#9c978c', i + 3); });
    for (const [sx, tx, k] of [[-11, -4, 1], [9, 5, 2], [-4, 8, 3]]) s += boulder(P(sx, tx), ax, 2.6, 1.8, 1.4, '#ecebe6', k + 11);   // white boulders
    for (const [sx, tx] of [[-8, 6], [6, -6], [12, 1]]) {   // cloud-pruned pines
      const q = P(sx, tx); s += stick([q[0], q[1], 0], [q[0], q[1], 2.6], .12, '#7a5f4a');
      for (const [dz, r, o] of [[1.4, .8, .6], [2.1, .7, -.5], [2.8, .6, 0]]) s += ball([q[0] + o * .5, q[1] - o * .3, dz], r, soft('#3f6b45'), .3);
    }
    return s;
  });
}
function jxMoonGateWall() {
  const c = [-157.5, 84], f = [.7081, .7061], u = [-f[1], f[0]], L = 12, H = 3.0;
  const P = (a, b) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b];
  const fp = ccw([P(-L / 2, -.2), P(L / 2, -.2), P(L / 2, .2), P(-L / 2, .2)]);
  return obj(fp, H + .6, () => {
    let s = solid(fp, 0, H, RED_WALL, RED_WALL) + solid(ccw([P(-L / 2 - .2, -.35), P(L / 2 + .2, -.35), P(L / 2 + .2, .35), P(-L / 2 - .2, .35)]), H, H + .25, ROOF, ROOF);
    const ring = (b) => Array.from({ length: 20 }, (_, i) => { const a = -Math.PI / 2 + i / 19 * Math.PI * 2; const q = P(Math.cos(a) * 1.15, b); return [q[0], q[1], 1.35 + Math.sin(a) * 1.15]; });
    for (const b of [.22, -.22]) { const r = ring(b); for (let i = 0; i < r.length - 1; i++) s += stick(r[i], r[i + 1], .06, '#efe6d6'); }   // the moon gate's white rim
    s += shape([...ring(.23)].map(p => p), '#4a3f3a', 0);   // the opening, seen dark
    return s;
  });
}

LANDMARKS.push(
  ...['w235418120', 'w235418122', 'w235418126', 'w235418131', 'w964275336', 'w964276465'].map(id => ({ name: '宮燈教室 ' + id, ids: [id], build: () => wing(id) })),
  { name: '行政大樓', ids: ['w235418117'], build: adminBuilding },
  { name: '覺軒', ids: ['w294124216'], build: chuehHsuan },
  { name: '覺軒花園', ids: [JX_CORRIDOR], build: () => [jxCorridor(), jxGardenBits(), jxMoonGateWall()].filter(Boolean) },
  { name: '白樓', ids: ['w294123966'], build: whiteHall },
  ...['w294617132', 'w295320454', 'w295320455'].map(id => ({ name: '亭 ' + id, ids: [id], build: () => pavilion(id) })),
  { name: '宮燈大道 beds', ids: [], build: () => findBeds().map((r, i) => bed(r, i)) },
  { name: '宮燈大道 lanterns', ids: [], build: () => LANTERN_AT().map(palaceLantern) },
);
