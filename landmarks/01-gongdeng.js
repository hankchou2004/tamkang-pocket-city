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

/* 行政大樓 (OSM w235418117; four pictures the user supplied: an aerial view, Street View of the front (2025, twice) and of
   the back): two halls joined by a short covered link. The north hall, on the road, is white and modern: a stone ground
   floor, a second floor set back behind a long terrace with white balustrades, a third floor over the middle only under
   a white cornice carved in a Chinese pattern, solar panels on the flat roof; a grand double stair climbs from the road
   to the terrace in two flights over a white lattice panel. The south hall, toward 宮燈大道, keeps the 宮燈 style: red
   walls and columns under a grey tiled roof, pines in front. Heights, the set-backs and the stair's size are read from
   the photos. */
function adminFront(c, ax, L, W, fwd) {   // fwd: the unit vector toward the road (its front)
  const n = fwd, P = (s, t) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t];
  const box = (s0, s1, t0, t1) => ccw([P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)]);
  const WH = '#f1efe8', WH_TOP = '#dcd9d0', F = 3.6, ST = { facade: 'office', wall: WH, top: WH_TOP, shop: 'none', floor: F, bay: 3.2, glass: ['#5f6d72', '#6a787d'], frame: '#e2dfd7', trim: '#f6f5f1' };
  const fp = box(-L / 2, L / 2, -W / 2, W / 2 + 6);
  return { fp, z1: 3 * F + 1.5, svg: () => {
    let s = block(box(-L / 2, L / 2, -W / 2, W / 2), 0, F, { ...ST, wall: '#e4e1d8' }).draw();                     // ground floor
    s += solid(box(-L / 2 - .3, L / 2 + .3, -W / 2 - .3, W / 2 + .3), F, F + .35, WH, WH_TOP);                       // the terrace slab
    for (const [a, b] of [[P(-L / 2, W / 2 + .2), P(L / 2, W / 2 + .2)], [P(-L / 2, W / 2 + .2), P(-L / 2, -W / 2)], [P(L / 2, W / 2 + .2), P(L / 2, -W / 2)]]) s += rail([...a, 0], [...b, 0], F + .35, F + 1.3, '#f4f3ee');
    s += block(box(-L / 2 + .5, L / 2 - .5, -W / 2, W / 2 - 3), F + .35, 2 * F + .35, ST).draw();                    // second floor, set back
    s += solid(box(-L / 2 + .2, L / 2 - .2, -W / 2 - .2, W / 2 - 2.7), 2 * F + .35, 2 * F + .75, WH, WH_TOP);
    for (const sg of [-1, 1]) s += rail([...P(sg * (L / 2 - .3), W / 2 - 2.9), 0], [...P(sg * L * .23, W / 2 - 2.9), 0], 2 * F + .75, 2 * F + 1.6, '#f4f3ee');   // the wings' roof terraces
    s += block(box(-L * .23, L * .23, -W / 2 + 1, W / 2 - 3.6), 2 * F + .75, 3 * F + .4, ST).draw();                 // third floor, the middle only
    s += solid(box(-L * .23 - .5, L * .23 + .5, -W / 2 + .5, W / 2 - 3.1), 3 * F + .4, 3 * F + 1.2, WH, WH_TOP);   // the carved cornice
    for (let k = -L * .23; k <= L * .23 + .01; k += 1.2) s += solid(box(k - .15, k + .15, W / 2 - 3.2, W / 2 - 3.0), 3 * F - .1, 3 * F + .4, '#e6e3db', '#e6e3db');
    s += solarArray(P(0, -2.5), ax, L * .4, 4, 3 * F + 1.2);
    // the grand double stair: a landing over a lattice panel, two flights down to the road
    s += solid(box(-3.2, 3.2, W / 2 + .3, W / 2 + 3.4), 0, F + .35, WH, WH_TOP);
    s += shape([[...P(2.6, W / 2 + 3.42), .4], [...P(-2.6, W / 2 + 3.42), .4], [...P(-2.6, W / 2 + 3.42), F - .1], [...P(2.6, W / 2 + 3.42), F - .1]], '#dedbd2', .2);   // the lattice
    for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) s += shape([[...P(-2.4 + j * .5 + .1, W / 2 + 3.44), .6 + i * .5], [...P(-2.4 + j * .5 + .35, W / 2 + 3.44), .6 + i * .5], [...P(-2.4 + j * .5 + .35, W / 2 + 3.44), .85 + i * .5], [...P(-2.4 + j * .5 + .1, W / 2 + 3.44), .85 + i * .5]], '#b9b6ad', 0);
    for (const sg of [-1, 1]) {
      const N = 12;
      for (let k = 0; k < N; k++) { const s0 = sg * (3.2 + (N - 1 - k) * .45), s1 = s0 + sg * .45, z = (k + 1) * (F + .35) / N;
        s += solid(box(Math.min(s0, s1), Math.max(s0, s1), W / 2 + 1.4, W / 2 + 3.4), 0, z, '#e9e7e0', '#d6d3cb'); }
      s += rail([...P(sg * 3.2, W / 2 + 3.4), F + .35], [...P(sg * (3.2 + N * .45), W / 2 + 3.4), 0], 0, .95, '#f4f3ee');
    }
    return s;
  } };
}
function adminBuilding() {
  const b = findBuilding('w235418117'); if (!b) return null;
  const AX = gdAx([1, 0]), AY = gdAx([0, 1]);
  const north = adminFront(gd([56.25, 74.25]), AX, 40.1, 15.4, AY);
  const south = palaceHall(gd([55.85, 55.8]), AX, 32.7, 14.4, { veranda: 2.0 });
  const linkC = gd([55.9, 64.9]), link = frame(linkC, AY, 4.2, 11.6);
  const linkPart = { fp: link.ring, z1: 6.5, svg: () =>
    block(link.ring, 0, .55, { facade: 'plain', wall: PLINTH, top: PLINTH_TOP, shop: 'none' }).draw() +
    block(frame(linkC, AY, 4.2, 8.6).ring, .55, 4.2, { facade: 'temple', wall: RED_WALL, top: RED_WALL, shop: 'none', bay: 3 }).draw() +
    roofOver({ c: linkC, ax: AY, L: 4.2, W: 11.6 }, 4.2, { roof: 'gabled', pitch: 28, roofColour: ROOF, roofTex: 'kawara', eaves: .4, wall: GABLE })() };
  return obj(ccw(b.ring), north.z1, () => planOrder([south, linkPart, north].map(p => ({ fp: p.fp, z1: p.z1, svg: p.svg() }))));
}

/* 覺軒會館 (OSM w294124216, named so there; the user's marked map and a 2025 Street View screenshot): the garden's café, a
   one-storey house of white walls, wooden doors and windows, under a grey tiled hipped roof. 淡江時報 528期 calls the
   garden 仿上海豫園. Walls follow the OSM outline; the roof over its oriented box. */
function chuehHsuan() {
  const b = findBuilding('w294124216'); if (!b) return null;
  const ring = ccw(b.ring), { c, ax, L, W } = b.obb, wallTop = 3.4, tp = Math.tan(26 * Math.PI / 180);
  return obj(ring, wallTop + W / 2 * tp, () =>
    block(ring, 0, .35, { facade: 'plain', wall: PLINTH, top: PLINTH_TOP, shop: 'none' }).draw() +
    block(ring, .35, wallTop, { facade: 'stucco', wall: '#eeece6', top: '#d9d7d0', shop: 'none', floor: 3.05, bay: 2.6, glass: ['#6f6458'], frame: '#8a6a4a' }).draw() +
    roofOver({ c, ax, L: L - 1, W: W - 1 }, wallTop, { roof: 'hipped', pitch: 26, roofColour: ROOF, roofTex: 'kawara', eaves: .8, ridgeCap: .3 })());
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
const JX_POND = [-138.5, 108], JX_AX = [.7061, -.7081];
const jxP = (sx, tx) => [JX_POND[0] + JX_AX[0] * sx - JX_AX[1] * tx, JX_POND[1] + JX_AX[1] * sx + JX_AX[0] * tx];
const JX_OUTLINE = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = 1 + .18 * Math.sin(a * 3 + 1); return jxP(Math.cos(a) * 6.5 * r, Math.sin(a) * 3.8 * r); });
// where a spot lands when the pond (part 覺軒花園#1) has been moved, turned or stretched on the development page
// (work/places.json): the rocks round it and the pines and boulders by it follow it there, keeping their own shape
function jxFollowPond(p) {
  const m = (typeof PLACE_EDITS !== 'undefined' && PLACE_EDITS && PLACE_EDITS.moves && PLACE_EDITS.moves['覺軒花園#1']) || null;
  if (!m) return p;
  const c = JX_POND, ang = -1.2566370614359181, s = m.s || 1, kl = s * (m.sl || 1), kw = s * (m.sw || 1);   // ang: the pond part's own long side
  const ca = Math.cos(ang), sa = Math.sin(ang), a = (m.rot || 0) * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
  const u0 = p[0] - c[0], v0 = p[1] - c[1], l = (u0 * ca + v0 * sa) * kl, w = (-u0 * sa + v0 * ca) * kw, u = l * ca - w * sa, v = l * sa + w * ca;
  return [c[0] + u * cs - v * sn + (m.dx || 0), c[1] + u * sn + v * cs + (m.dy || 0)];
}
// the pond alone (its outline stays the old part's, so earlier moves of it still apply)
function jxGardenBits() {
  return obj(polygon(JX_POND[0], JX_POND[1], 9, 10), .3, () => shape(atZ(ccw(JX_OUTLINE), .12), '#6f9a94', .4));
}
// the rocks round the pond, the white boulders and the cloud-pruned pines: each its own part, to move one by one
function jxGardenPieces() {
  const out = [];
  JX_OUTLINE.forEach((p0, i) => { if (i % 2) return; const p = jxFollowPond(p0);
    out.push(obj(polygon(p[0], p[1], .8, 8), 1.2, () => boulder(p, JX_AX, 1.3, 1.0, .6 + (i % 3) * .2, '#9c978c', i + 3))); });
  for (const [sx, tx, k] of [[-11, -4, 1], [9, 5, 2], [-4, 8, 3]]) { const p = jxFollowPond(jxP(sx, tx));
    out.push(obj(polygon(p[0], p[1], 1.5, 8), 1.5, () => boulder(p, JX_AX, 2.6, 1.8, 1.4, '#ecebe6', k + 11))); }
  for (const [sx, tx] of [[-8, 6], [6, -6], [12, 1]]) { const q = jxFollowPond(jxP(sx, tx));
    out.push(obj(polygon(q[0], q[1], 1.3, 8), 3.4, () => { let s = stick([q[0], q[1], 0], [q[0], q[1], 2.6], .12, '#7a5f4a');
      for (const [dz, r, o] of [[1.4, .8, .6], [2.1, .7, -.5], [2.8, .6, 0]]) s += ball([q[0] + o * .5, q[1] - o * .3, dz], r, soft('#3f6b45'), .3);
      return s; })); }
  return out;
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

// the cloud walls (雲牆, 豫園-style) round 覺軒花園: Street View screenshots from its two entrances (2025) show them red, their
// tops a wavy band of grey tiles rising and dipping, a round moon gate rimmed in white at entrance 2, a plain opening at entrance 1. The user's marked map sets the
// garden: from 覺軒會館 north to the 宮燈 wing, west past the small building; entrance 1 on the east side, entrance 2 on
// the west. The walls' lines follow that map (推定). cloudWall(a, b, gate): a wall from a to b, a moon gate at `gate`
// (0..1 along it) or none.
function cloudWall(a, b, gate = null, moon = true) {   // moon: a round moon gate with a white rim, else a plain opening
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = Math.max(48, Math.round(L / .1));
  const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], top = t => 2.75 + .4 * Math.sin(t * L / 4 * Math.PI), gr = 1.0, gz = 1.12;
  return obj(ccw([[...a], [...b], [b[0] + d[1] * .5, b[1] - d[0] * .5], [a[0] + d[1] * .5, a[1] - d[0] * .5]]), 3.4, () => {
    let s = '';
    for (let i = 0; i < N; i++) {
      const t0 = i / N, t1 = (i + 1) / N, p = P(t0), q = P(t1);
      const bottom = t => { if (gate == null) return 0; const off = (t - gate) * L;   // the wall's foot: up over the opening, following the gate's arc
        return moon ? (Math.abs(off) < gr ? gz + Math.sqrt(gr * gr - off * off) : 0) : (Math.abs(off) < .75 ? 2.2 : 0); };
      const mid = gate == null ? 99 : Math.abs(((t0 + t1) / 2 - gate) * L);
      const z0 = bottom(t0), z1 = bottom(t1);
      s += shape([[...p, z0], [...q, z1], [...q, top(t1)], [...p, top(t0)]], RED_WALL, 0) + stick([...p, top(t0) + .1], [...q, top(t1) + .1], .16, ROOF);
      if (moon && mid < gr) {   // below the moon gate's round: the wall up to the circle's lower arc
        const low = t => { const off = (t - gate) * L; return Math.abs(off) < gr ? gz - Math.sqrt(gr * gr - off * off) : 0; };
        s += shape([[...p, 0], [...q, 0], [...q, low(t1)], [...p, low(t0)]], RED_WALL, 0);
      }
    }
    s += line([[...a, 0], [...b, 0]]) + line([[...a, 0], [...a, top(0)]]) + line([[...b, 0], [...b, top(1)]]);
    if (gate != null && moon) {   // the white rim: a flat ring on both faces, flush with the wall, joined through the opening
      const g = P(gate), M = 48, nn = [-d[1], d[0]];
      const ring = (r, o) => Array.from({ length: M }, (_, i) => { const an = i / M * Math.PI * 2; return [g[0] + d[0] * Math.cos(an) * r + nn[0] * o, g[1] + d[1] * Math.cos(an) * r + nn[1] * o, gz + Math.sin(an) * r]; });
      for (const o of [.03, -.03]) { const I = ring(gr, o), O = ring(gr + .2, o); for (let i = 0; i < M; i++) s += face([I[i], I[(i + 1) % M], O[(i + 1) % M], O[i]], '#efe6d6'); }
      s += loft(ring(gr, .03), ring(gr, -.03), '#e4dccb');
    }
    return s;
  });
}
const JX_WALL = { a: [-138.9, 83.0], b: [-122.5, 99.5], c: [-150.7, 122.1], d: [-169.0, 111.8] };
// entrance 1 (east) is a plain opening; only entrance 2 (west) is a moon gate (the user's note)
const jxWalls = () => [cloudWall(JX_WALL.a, JX_WALL.b, .595, false),   // entrance 1 where the path crosses (OSM)
  cloudWall(JX_WALL.c, JX_WALL.d, .35, true), cloudWall(JX_WALL.d, JX_WALL.a)];


// the round fountain bowl and the vine pergola by the pond west of 校史館 (a 2025 Street View screenshot, 校史館外水池建築;
// the user's mark 3, where OSM draws a thin roof w295320083): a wide white bowl with a blue key-pattern band round its
// rim and water lilies in it, on a ring of gravel edged with stones; a white steel pergola under vines beside it.
const GD_BOWL = 'w295320083';
function gdBowl() {
  const b = findBuilding(GD_BOWL); if (!b) return null;
  const { c, ax } = b.obb, n = [-ax[1], ax[0]];
  return obj(ccw(b.ring), 2.8, () => {
    let s = shape(atZ(polygon(c[0], c[1], 3.4, 18), .05), '#d9d3c4', .3);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; s += ball([c[0] + Math.cos(a) * 3.4, c[1] + Math.sin(a) * 3.4, .1], .25, soft('#bdb6a8'), .1); }
    s += loft(atZ(polygon(c[0], c[1], 1.2, 20), .1), atZ(polygon(c[0], c[1], 2.5, 20), .9), nn => tone(nn, soft('#f1efe8')));
    s += loft(atZ(polygon(c[0], c[1], 2.52, 20), .62), atZ(polygon(c[0], c[1], 2.52, 20), .8), nn => tone(nn, soft('#3d5f8f')));   // the key band
    s += shape(atZ(polygon(c[0], c[1], 2.35, 20), .85), '#6f8f7a', .3);
    const pc = [c[0] + n[0] * 6, c[1] + n[1] * 6];   // the pergola (on the far side from 校史館)
    for (const sa of [-4, 0, 4]) for (const tb of [-1, 1]) { const q = [pc[0] + ax[0] * sa + n[0] * tb, pc[1] + ax[1] * sa + n[1] * tb]; s += stick([...q, 0], [...q, 2.4], .05, '#ecebe6'); }
    for (const sa of [-3, -1, 1, 3]) s += ball([pc[0] + ax[0] * sa, pc[1] + ax[1] * sa, 2.6], .9, soft('#5f8a4c'), .3);
    return s;
  });
}

// the small red hall on the lawn south of the 宮燈 halls (a 2025 Street View screenshot, 紅色建築物; the user's mark 2,
// OSM building w294124857):
// red walls, a small window and a meter box on its end, a grey tiled gable roof with a dark ridge, among trees.
const GD_REDHALL = 'w294124857';
function gdRedHall() {
  const b = findBuilding(GD_REDHALL); if (!b) return null;
  const { c, ax, L, W } = b.obb, h = 3.0, ring = ccw(b.ring);
  return obj(ring, h + 2, () => block(ring, 0, h, { facade: 'plain', wall: RED_WALL, top: RED_WALL, shop: 'none' }).draw() +
    roofOver({ c, ax, L, W }, h, { roof: 'gabled', pitch: 28, roofColour: ROOF, roofTex: 'kawara', eaves: .5, wall: RED_WALL })());
}

// the open pavilion in 覺軒花園 (OSM building w971535313, drawn white by the map before; a 2025 Street View screenshot the
// user supplied): no walls, red columns round a stone floor, red railings with bench seats between them, a grey tiled
// hipped roof with round-tile eaves, a rockery behind it. Height and column spacing read from the screenshot.
const JX_PAVILION = 'w971535313';
function jxPavilion() {
  const b = findBuilding(JX_PAVILION); if (!b) return null;
  const ring = ccw(b.ring), { c, ax, L, W } = b.obb, H = 2.9;
  return obj(ring, H + 2.2, () => {
    let s = solid(ring, 0, .35, PLINTH, PLINTH_TOP);
    const inner = toward(c, ring, .88), P = frame(c, ax, L * .88, W * .88).P;
    for (const [u, v] of [[-.5, -.5], [0, -.5], [.5, -.5], [.5, .5], [0, .5], [-.5, .5], [-.5, 0], [.5, 0]]) { const q = P(u * L * .88, v * W * .88); s += stick([q[0], q[1], .35], [q[0], q[1], H], .13, COLUMN); }
    for (let i = 0; i < inner.length; i++) s += rail([...inner[i], 0], [...inner[(i + 1) % inner.length], 0], .35, .9, COLUMN);
    s += solid(toward(c, ring, 1.05), H, H + .25, BEAM, BEAM);
    s += roofOver({ c, ax, L: L + .8, W: W + .8 }, H + .25, { roof: 'hipped', pitch: 30, roofColour: ROOF, roofTex: 'kawara', eaves: .6, ridgeCap: .3 })();
    return s;
  });
}

LANDMARKS.push(
  ...['w235418120', 'w235418122', 'w235418126', 'w235418131', 'w964275336', 'w964276465'].map(id => ({ name: '宮燈教室 ' + id, ids: [id], build: () => wing(id) })),
  { name: '行政大樓', ids: ['w235418117'], build: adminBuilding },
  { name: '覺軒會館', ids: ['w294124216'], build: chuehHsuan },
  { name: '覺軒花園', ids: [JX_CORRIDOR], build: () => [jxCorridor(), jxGardenBits(), ...jxWalls(), ...jxGardenPieces()].filter(Boolean) },   // the order keeps the parts' keys (#0 corridor, #1 pond, #2-#4 walls)
  { name: '覺軒花園亭', ids: [JX_PAVILION], build: jxPavilion },
  { name: '噴水缽與花架', ids: [GD_BOWL], build: gdBowl },
  { name: '紅牆小屋', ids: [GD_REDHALL], build: gdRedHall },
  { name: '白樓', ids: ['w294123966'], build: whiteHall },
  // the three pavilions, each its own entry (with one name they were one, and a tap on any went to 先覺亭)
  ...[['w295320454', '先覺亭'], ['w295320455', '涼亭（覺軒旁）'], ['w294617132', '涼亭（宮燈教室間）']].map(([id, name]) => ({ name, ids: [id], build: () => pavilion(id) })),
  { name: '宮燈大道 beds', ids: [], build: () => findBeds().map((r, i) => bed(r, i)) },
  { name: '宮燈大道 lanterns', ids: [], build: () => LANTERN_AT().map(palaceLantern) },
);
