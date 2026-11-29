/* ====================== District 16: small buildings the map left plain ======================
   Outlines from OpenStreetMap; shapes after Street View screenshots the user supplied (2025, viewed only, not stored). */

// the public toilet among the 宮燈 halls (OSM w285875917, amenity=toilets): a small palace-style hall like its
// neighbours, red walls with small windows, a veranda of red columns along its front with painted beams, a grey tiled
// hip-and-gable roof, a stepped stone base, a ramp with steel handrails at one end. Which side is the front is 推定
// (toward the path).
const GD_TOILET = 'w285875917';
function gdToilet() {
  const b = findBuilding(GD_TOILET); if (!b) return null;
  const ring = ccw(b.ring), { c, ax, L, W } = b.obb, wallTop = 3.2, tp = Math.tan(30 * Math.PI / 180), f = frame(c, ax, L, W);
  const core = ccw(frame(f.P(0, -.9), ax, L - .6, W - 2.2).ring);   // the walls stand back behind the veranda
  const Wg = W * .45, Lg = L - (W - Wg), zg = wallTop + (W - Wg) / 2 * tp;
  return obj(ring, wallTop + W / 2 * tp, () => {
    let s = solid(ring, 0, .45, PLINTH, PLINTH_TOP);
    s += block(core, .45, wallTop, { facade: 'temple', wall: RED_WALL, top: RED_WALL, shop: 'none', bay: 2.8, floor: 2.75 }).draw();
    for (let k = 0; k < 5; k++) { const q = f.P(-L / 2 + .5 + (L - 1) * k / 4, W / 2 - .45); s += stick([q[0], q[1], .45], [q[0], q[1], wallTop], .14, COLUMN); }
    s += solid(ccw(frame(f.P(0, W / 2 - .45), ax, L, .3).ring), wallTop - .45, wallTop, BEAM, BEAM);   // the painted beam
    s += roofOver({ c, ax, L: L - .4, W: W - .4 }, wallTop, { roof: 'hipped', pitch: 30, roofColour: ROOF, roofTex: 'kawara', eaves: .8, ridgeCap: .3 })();
    s += roofOver({ c, ax, L: Lg - .6, W: Wg }, zg - .3, { roof: 'gabled', pitch: 30, roofColour: ROOF, roofTex: 'kawara', eaves: .2, wall: GABLE, ridgeCap: .3 })();
    const r0 = f.P(L / 2 + .2, W / 2 - 1), r1 = f.P(L / 2 + 3.5, W / 2 - 1), r2 = f.P(L / 2 + 3.5, W / 2 + .4), r3 = f.P(L / 2 + .2, W / 2 + .4);   // the ramp
    s += shape([[...r0, .45], [...r1, .05], [...r2, .05], [...r3, .45]], '#a9a59d', .3);
    for (const t of [W / 2 - 1, W / 2 + .4]) s += rail([...f.P(L / 2 + .2, t), .45], [...f.P(L / 2 + 3.5, t), .05], .45, 1.3, '#c9ccce');
    return s;
  });
}

// the white pergola by 福園 (OSM shelter w513476758, the user's unknown building 2; three screenshots): square white concrete posts in pairs carrying
// long beams and close cross slats, vines over parts of it, a brick path under it, steps down to the road at its end,
// clipped hedges along both sides. About 2.8 m high (read from the screenshots).
const ML_PERGOLA = 'w513476758';
function lawnPergola() {
  const b = findBuilding(ML_PERGOLA); if (!b) return null;
  const { c, ax, L } = b.obb, n = [-ax[1], ax[0]], W = 3.2, H = 2.8, WHITE_C = '#ecebe5';
  const P = (s, t, z = 0) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t, z];
  const fp = ccw([P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, W / 2), P(-L / 2, W / 2)].map(p => p.slice(0, 2)));
  return obj(fp, H + .5, () => {
    let s = shape(atZ(fp, .05), '#b8644a', .3);   // the brick path
    for (let k = -L / 2 + .3; k <= L / 2 - .2; k += 2.5) for (const t of [-W / 2 + .2, W / 2 - .2]) s += solid(ccw([P(k - .13, t - .13), P(k + .13, t - .13), P(k + .13, t + .13), P(k - .13, t + .13)].map(p => p.slice(0, 2))), 0, H, WHITE_C, WHITE_C);
    for (const t of [-W / 2 + .2, W / 2 - .2]) s += solid(ccw([P(-L / 2, t - .1), P(L / 2, t - .1), P(L / 2, t + .1), P(-L / 2, t + .1)].map(p => p.slice(0, 2))), H, H + .22, WHITE_C, WHITE_C);
    for (let k = -L / 2; k <= L / 2; k += .6) s += solid(ccw([P(k - .05, -W / 2 - .3), P(k + .05, -W / 2 - .3), P(k + .05, W / 2 + .3), P(k - .05, W / 2 + .3)].map(p => p.slice(0, 2))), H + .22, H + .36, WHITE_C, WHITE_C);
    for (let k = -L / 2 + 2; k < L / 2; k += 7) s += ball(P(k, (k % 2 ? .8 : -.6), H + .5), 1.0, soft('#6c8f4c'), .3);   // vines
    for (const t of [-W / 2 - .7, W / 2 + .7]) for (let k = -L / 2; k < L / 2; k += 1.6) s += ball(P(k, t, .45), .6, soft('#4f7d3e'), .2);   // hedges
    for (let i = 0; i < 4; i++) s += solid(ccw([P(L / 2 + i * .35, -W / 2), P(L / 2 + (i + 1) * .35, -W / 2), P(L / 2 + (i + 1) * .35, W / 2), P(L / 2 + i * .35, W / 2)].map(p => p.slice(0, 2))), 0, .6 - i * .15, '#a39f97', '#b1ada5');   // steps down
    return s;
  });
}

LANDMARKS.push(
  { name: '公共廁所（宮燈教室旁）', ids: [GD_TOILET], build: gdToilet },
  { name: '白色花架（福園旁）', ids: [ML_PERGOLA], build: lawnPergola },
);

// the "building" OSM draws between 覺生紀念圖書館 and 外國語文大樓 (w294115429; the user's unknown building 1, an aerial view
// and Street View of 水源街二段, 2024-2025): no building but a raised yard. Walled in on all four sides (the user's note): along the street a
// high retaining wall of weathered grey concrete, about 4 m, lower walls on the other sides (推定); the cooling tower beside it (libraryWalk), big blue chilled-water pipes along the walls' top
// (Street View, 2025): most likely the air-conditioning plant's cooling tower yard (推定); earth, grass and a few big trees behind it.
// The wall's side (south-east, on 水源街) is read from the aerial view; the tower's size and the trees' places are 示意.
const LIB_YARD = 'w294115429', LIB_WALK = 'w517499723';
// the whole walled compound: the yard and the cooling tower's outline in one wall (the user: one enclosure). The ground
// inside is raised about 2.4 m above the street; the wall stands to 4 m on 水源街 and to about 3 m on the other sides.
const LIB_GROUND = 2.4;
function libraryCompound() {
  const a = findBuilding(LIB_YARD), t = findBuilding(LIB_WALK); if (!a || !t) return null;
  const pts = a.ring.concat(t.ring), hull = (() => {   // the convex hull of both outlines
    const P = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    const lo = [], up = []; for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of P.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); })();
  const ring = ccw(hull), c = ring.reduce((m, p) => [m[0] + p[0] / ring.length, m[1] + p[1] / ring.length], [0, 0]);
  const A = a.ring[1], B = a.ring[2], sn = (() => { const d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...d), n = [d[1] / L, -d[0] / L], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    return (m[0] + n[0] - c[0]) * n[0] + (m[1] + n[1] - c[1]) * n[1] > 0 ? n : [-n[0], -n[1]]; })();   // 水源街's side, outward
  return obj(ring, 9, () => {
    let s = solid(toward(c, ring, .97), 0, LIB_GROUND, '#8e8f88', '#a99a7f') + shape(atZ(toward(c, ring, .75), LIB_GROUND + .02), '#93a86e', 0);   // the raised ground
    for (let i = 0; i < ring.length; i++) {
      const p0 = ring[i], p1 = ring[(i + 1) % ring.length], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L < .5) continue;
      let n = [(p1[1] - p0[1]) / L, -(p1[0] - p0[0]) / L]; const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      if ((mid[0] + n[0] - c[0]) * n[0] + (mid[1] + n[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
      const street = n[0] * sn[0] + n[1] * sn[1] > .8, h = street ? 4.0 : 3.0;
      s += solid(ccw([p0, p1, [p1[0] - n[0] * .5, p1[1] - n[1] * .5], [p0[0] - n[0] * .5, p0[1] - n[1] * .5]]), 0, h, '#8e8f88', '#7f8f5a');
      if (!street) for (const [o, r] of [[.9, .32], [1.6, .28]]) s += stick([p0[0] - n[0] * o, p0[1] - n[1] * o, h + r], [p1[0] - n[0] * o, p1[1] - n[1] * o, h + r], r, '#3d7fc4');   // the blue pipes
    }
    return s;
  });
}
function libraryYardTrees() {   // the trees on the raised ground, each its own part
  const b = findBuilding(LIB_YARD); if (!b) return [];
  const { c, ax, L, W } = b.obb, f = frame(c, ax, L, W), z = LIB_GROUND;
  return [[-.3, .25], [.15, .3], [-.38, -.05]].map(([uu, vv]) => { const q = f.P(uu * L, vv * W);
    return obj(polygon(q[0], q[1], 1.6, 8), z + 9, () => { let s = stick([q[0], q[1], z], [q[0], q[1], z + 4], .3, '#7a6352');
      for (const [dx, dy, dz, r] of [[0, 0, 6.5, 3.4], [1.8, .8, 5.8, 2.5], [-1.6, -.8, 6, 2.6]]) s += ball([q[0] + dx, q[1] + dy, z + dz], r, soft('#5f8a4c'), .3); return s; }); });
}
// the thin block beside it (w517499723) is the cooling tower (the user's mark on the Street View screenshot): a long grey
// slatted box on a steel frame, a caged ladder at its end and a railing round its top, standing on the top of the high
// concrete wall (the raised ground behind it). Its height above the street read from the screenshot.
function libraryWalk() {
  const b = findBuilding(LIB_WALK); if (!b) return null;
  const ring = ccw(b.ring), { c, ax, L, W } = b.obb, base = LIB_GROUND, cf = frame(c, ax, L - .6, W - .6);   // on the compound's raised ground
  return obj(ring, base + 6.2, () => {
    let s = '';
    for (let k = -L / 2 + .6; k <= L / 2 - .5; k += 3) for (const t of [-W / 2 + .5, W / 2 - .5]) { const q = cf.P(k, t); s += stick([q[0], q[1], base], [q[0], q[1], base + 1.5], .1, '#6f7477'); }
    s += solid(ccw(cf.ring), base + 1.5, base + 5, '#9ea2a3', '#b3b7b8');
    for (let k = -L / 2 + .5; k <= L / 2 - .5; k += .35) for (const t of [-W / 2 + .28, W / 2 - .28]) { const q = cf.P(k, t); s += edge([q[0], q[1], base + 1.7], [q[0], q[1], base + 4.8], '#7f8486', .03); }   // the slats
    const r = cf.ring; for (let i2 = 0; i2 < r.length; i2++) s += rail([...r[i2], 0], [...r[(i2 + 1) % r.length], 0], base + 5, base + 5.9, '#c4c8ca');
    const lq = cf.P(L / 2 - .1, 0); s += stick([lq[0], lq[1], base], [lq[0], lq[1], base + 5.9], .04, '#c4c8ca');
    for (let z = base + .5; z < base + 5.8; z += .5) s += ball([lq[0], lq[1], z], .3, soft('#c4c8ca'), .1);   // the ladder's cage, suggested
    return s;
  });
}

// the small building by the courts at 五虎崗 (OSM w1102508411, tagged toilets; the user's unknown building 2, with an
// aerial view): one storey under a brown-red tiled roof, like the small houses beside the courts. Height 推定.
const COURT_HOUSE = 'w1102508411';
function courtHouse() {
  const b = findBuilding(COURT_HOUSE); if (!b) return null;
  const ring = ccw(b.ring), h = 2.8;
  return obj(ring, h + 2, () => block(ring, 0, h, { facade: 'stucco', wall: '#e6e1d6', top: '#d6d1c6', shop: 'none', floor: h, bay: 2.4, glass: ['#6f7a7e'] }).draw() +
    roofOver(b.obb, h, { roof: 'gabled', pitch: 24, roofColour: '#9a4b38', eaves: .4, wall: '#e6e1d6' })());
}

LANDMARKS.push(
  { name: '圖書館旁空地', ids: [LIB_YARD], build: () => [libraryCompound(), ...libraryYardTrees()], unlisted: true },
  { name: '冷卻水塔（圖書館旁）', ids: [LIB_WALK], build: libraryWalk },
  { name: '球場旁小屋', ids: [COURT_HOUSE], build: courtHouse },
);
