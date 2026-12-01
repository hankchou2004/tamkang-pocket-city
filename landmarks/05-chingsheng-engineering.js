/* ====================== District 5: 工學 and 驚聲 ======================
   驚聲紀念大樓: 淡江時報 865期 — in use from October 民國71年; a round front part of four storeys and a rectangular rear part
   of twelve; the rectangle stands for science, the circle for art. 1070期 — finished 1982, one basement and twelve storeys,
   then the tallest university building in Taiwan (OSM tags the tower 10 levels; the source's 12 is drawn). Commons
   "Ching-sheng Memorial Hall 01/02 20250804" and "... 2026-08-03", and a photo the user supplied: a pale grey-white
   concrete tower; solid end blocks with small punched windows, a lower middle bar of deep window bands with planted
   balconies, at the outer end a tall solid pier and a dark glazed slot; in front, a tan block and a drum with a cornice
   and two bands of white lattice; a white balustrade round a low podium and a balustraded canopy over the entrance. OSM parts: tower w235418157, round part w295324709, terrace w461340670.
   工學大樓: 1070期 — the new 工學大樓 opened in 1993 (OSM: eight levels). 工學館 (OSM: five levels): 淡江大學校園素材庫 photos — tan panels between white pilasters
   under a deep white cornice; 工學大樓 white tiles and recessed window bands (its mosaic stair tower is not drawn).
   工學大樓's roof: an aerial photo (萌芽悠遊網, 2021-04-22, viewed only, not stored) shows it painted green, with long tan
   barrel-vault skylights running along the building, a small solar array, and air-conditioning plant and tanks at one end.
   the number, length and place of the vaults,
   the array and the plant are read by eye from the one photo (推定).
   建築館: a street-level photo the user supplied (2025) — white walls, grey window bays, four storeys. */
const JS_TOWER = 'w235418157', JS_ROUND = 'w295324709', JS_TERRACE = 'w461340670', ENG = 'w235418104', ENG_MAIN = 'w235418107', ARCH = 'w294126064';

// the tower split along its axis (from the OSM outline, clipped in its own frame): the end block beside the drum, the
// middle bar of window bands, and the far end block
const JS_END_R = [[188.21, -64.52], [190.19, -72.25], [187.68, -75.85], [189.99, -77.48], [190.2, -79.07], [175.07, -98.65], [172.68, -99.08], [166.09, -94.5], [164.93, -94.23], [162.68, -92.7], [172.08, -80.51], [172.78, -81.02], [185.45, -65.2]];
const JS_MID = [[163.76, -90.94], [142.19, -75.04], [150.2, -64.68], [172.08, -80.51], [162.74, -92.6]];
const JS_END_L = [[141.89, -74.52], [142.3, -73.58], [140.92, -72.65], [140.22, -71.39], [140.49, -70.17], [141.43, -69.44], [142.58, -69.42], [143.7, -70.07], [145.19, -68.06], [146.63, -69.11], [147.27, -68.2], [144.07, -65.67], [146.59, -62.07], [150.2, -64.68], [142.19, -75.04]];
const JS_WHITE = '#ecebe6', JS_TOP = '#d9d7d0';

function chingSheng() {
  const t = findBuilding(JS_TOWER), r = findBuilding(JS_ROUND), ter = findBuilding(JS_TERRACE); if (!t) return null;
  const F = 3.4, H = 12 * F, dc = [171.9, -52.6], dr = 10.3, { c, ax } = t.obb, P = (s, u) => [c[0] + ax[0] * s - ax[1] * u, c[1] + ax[1] * s + ax[0] * u];
  const box = (s, u, l, w) => ccw(frame(P(s, u), ax, l, w).ring);
  const endSt = { facade: 'stucco', wall: JS_WHITE, top: JS_TOP, shop: 'none', floor: F, bay: 3.6, frame: '#5d6468', glass: ['#4f5a5f'] };
  const parts = [];

  const add = (fp, z1, mk) => parts.push({ fp, z1, mk });   // mk draws at draw time
  // end block beside the drum: punched windows; at its outer end a tall solid pier and a dark glazed slot
  add(ccw(JS_END_R), H, () => block(ccw(JS_END_R), 0, H, endSt).draw());
  add(box(-19.5, 3.2, 1.4, 26.6), H + 1, () => solid(box(-19.5, 3.2, 1.4, 26.6), 0, H + 1, '#3d4549', '#4a5357'));
  add(box(-21.4, 3.6, 2.4, 25), H + 3, () => solid(box(-21.4, 3.6, 2.4, 25), 0, H + 3, JS_WHITE, JS_TOP));
  // middle bar: deep window bands with planted balconies, one storey lower than the ends
  add(ccw(JS_MID), H - F, () => block(ccw(JS_MID), 0, H - F, { facade: 'office', wall: JS_WHITE, top: JS_TOP, shop: 'none', floor: F, bay: 3, glass: ['#4d585d', '#56626a'], frame: '#c9c8c2', trim: '#8fae78' }).draw() +
    solid(toward(avg(JS_MID), ccw(JS_MID), .55), H - F, H - F + 2.4, JS_WHITE, JS_TOP));
  add(ccw(JS_END_L), H, () => block(ccw(JS_END_L), 0, H, endSt).draw());
  if (r) {
    const rr = ccw(r.ring), circ = (k, z0, z1, col, top) => solid(polygon(dc[0], dc[1], dr + .15 + k, 36), z0, z1, col, top);
    add(rr, 4 * F + 1, () => {
    let s = block(rr, 0, 4 * F, { facade: 'office', wall: '#ccb79d', top: '#c2ad94', shop: 'none', floor: F, bay: 2.6, glass: ['#5d5a55'], frame: '#9b8a76' }).draw();
    s += circ(0, 0, 4 * F, '#f1efe9', '#e4e1d9') + circ(.45, 4 * F, 4 * F + .7, '#f6f5f1', '#e9e7e1');   // drum and its cornice
    // two bands of white lattice (round openings) on the side facing the reader
    if (UPX < .35) for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * Math.PI, n = [Math.cos(a), Math.sin(a), 0]; if (!vis(n)) continue;
      for (const z of [2.4, 3.9, 8.0, 9.6, 11.2]) s += ball([dc[0] + n[0] * (dr + .05), dc[1] + n[1] * (dr + .05), z], .42, soft('#b9b2a6'), .15); }
    return s; });
  }
  if (ter) {   // a low podium round the drum with a white balustrade on its outer edges
    const tr = ccw(ter.ring);
    add(tr, 2, () => {
    let s = solid(tr, 0, .45, '#cbc7be', '#d3cfc6');
    for (let i = 0; i < tr.length; i++) {
      const p = tr[i], q = tr[(i + 1) % tr.length];
      if (Math.hypot(p[0] - dc[0], p[1] - dc[1]) < dr + 1.2 && Math.hypot(q[0] - dc[0], q[1] - dc[1]) < dr + 1.2) continue;
      s += rail(p, q, .45, 1.35);
    }
    return s; });
  }
  // the entrance canopy between the drum and the tower, a white balustrade on top (placed by eye from the photos)
  const can = box(-6.5, -15.5, 7, 6);
  add(can, 5.4, () => {
  let cs = solid(can, 4.0, 4.5, '#f4f3ef', '#e8e7e2');
  for (const [s, u] of [[-9.6, -18.1], [-3.4, -18.1]]) { const q = P(s, u); cs += stick([q[0], q[1], .45], [q[0], q[1], 4.0], .14, '#f4f3ef'); }
  for (let i = 0; i < can.length; i++) cs += rail(can[i], can[(i + 1) % can.length], 4.5, 5.4);
  return cs; });
  return obj(ccw(t.ring), H + 3, () => planOrder(parts.map(q => ({ fp: q.fp, z1: q.z1, svg: q.mk() }))));
}


// 工學館 (素材庫 photos): tan panels between white pilasters, white window frames, a deep white concrete cornice
function engHall() {
  const b = findBuilding(ENG); if (!b) return null;
  const ring = ccw(b.ring), F = 3.6, h = 5 * F;
  return obj(ring, h + 1.2, () => block(ring, 0, h, { facade: 'office', wall: '#c9b995', top: '#d1ccc2', shop: 'none', floor: F, bay: 3.2, glass: ['#5d676c'], frame: '#f2f1ec', trim: '#f2f1ec' }).draw() +
    solid(toward(b.obb.c, ring, 1.05), h, h + .9, '#f3f2ee', '#e4e3de'));
}

// a barrel-vault skylight along the building's axis: a half cylinder of radius r from station s0 to s1, offset t across,
// on the roof at z (P: the building's frame, stations s along its axis and t across)
function vaultStrip(P, s0, s1, t, r, z, col) {
  const N = 6, pt = (s, a) => { const q = P(s, t + Math.cos(a) * r); return [q[0], q[1], z + Math.sin(a) * r]; };
  let out = '';
  for (let i = 0; i < N; i++) { const a0 = Math.PI * i / N, a1 = Math.PI * (i + 1) / N; out += shape([pt(s0, a0), pt(s1, a0), pt(s1, a1), pt(s0, a1)], col, .3); }
  for (const s of [s0, s1]) out += shape(Array.from({ length: N + 1 }, (_, i) => pt(s, Math.PI * i / N)), mix(col, '#51465a', .12), .3);
  return out;
}
// 工學大樓's main entrance (two Street View images, viewed only): on the projecting bay facing the carport road (OSM edge
// 226.4,-111.0 -> 224.0,-101.5), a wide flight of about eight steps between white balustrades up to the entrance, under a
// white portico whose roof is a terrace with a white balustrade, the name "Main Engineering Building" on its front.
// The heights and depths are read by eye (推定).
function engEntrance() {
  const A = [226.4, -111.0], B = [224.0, -101.5], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-.968, -.252];
  const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], P = (a, t, z = 0) => [m[0] + u[0] * a + n[0] * t, m[1] + u[1] * a + n[1] * t, z];
  const box = (a0, a1, t0, t1) => ccw([P(a0, t0), P(a1, t0), P(a1, t1), P(a0, t1)].map(p => p.slice(0, 2)));
  const WHITE = '#f1efe8', TOP = '#e2dfd6', STEP = '#c9c5bc', H = 1.3, hw = 4.2, land = 2.2, run = 2.8, PZ = 4.4;
  let s = solid(box(-hw, hw, 0, land), 0, H, '#d9d6ce', TOP);                                                   // the landing before the doors
  for (let k = 0; k < 8; k++) s += solid(box(-hw + .6, hw - .6, land + k * run / 8, land + (k + 1) * run / 8), 0, H - k * H / 8, STEP, '#d3cfc6');   // the steps
  for (const a of [-hw, hw]) { s += solid(box(a - .25, a + .25, 0, land + run), 0, .5, '#d9d6ce', TOP);         // the cheek walls, their balustrades
    s += stick(P(a, land, H + .9), P(a, land + run, .9), .07, WHITE) + stick(P(a, land + run, .5), P(a, land + run, 1.2), .1, WHITE);
    for (let k = 0; k <= 4; k++) { const t = land + run * k / 4; s += stick(P(a, t, Math.max(.5, H - H * k / 4)), P(a, t, Math.max(.5, H - H * k / 4) + .9), .05, WHITE); } }
  for (const a of [-hw + .4, hw - .4]) s += solid(box(a - .3, a + .3, land - .6, land), H, PZ, WHITE, TOP);       // the portico's piers
  s += solid(box(-hw, hw, 0, land), PZ, PZ + .45, WHITE, TOP);                                                    // its roof, a terrace
  s += rail(P(-hw, land), P(hw, land), PZ + .45, PZ + 1.4, WHITE) + rail(P(-hw, 0), P(-hw, land), PZ + .45, PZ + 1.4, WHITE) + rail(P(hw, 0), P(hw, land), PZ + .45, PZ + 1.4, WHITE);
  s += shape([P(-2.4, land + .01, PZ + .08), P(2.4, land + .01, PZ + .08), P(2.4, land + .01, PZ + .36), P(-2.4, land + .01, PZ + .36)], '#5a5f63', .1);   // the name
  return s;
}
TREE_CLEAR.push([219.5, -107.4, 5]);   // the way up to it kept clear
// its second entrance, in the recess on the same side (a Street View image from the road, viewed only): a wide flight
// of steps between white balustrades up to a landing before the entrance in the recessed wall. Heights read by eye (推定).
function engRecessEntrance() {
  const m = [223.47, -55.63], n = [-.968, -.252], u = [-n[1], n[0]], P = (a, t, z = 0) => [m[0] + u[0] * a + n[0] * t, m[1] + u[1] * a + n[1] * t, z];
  const box = (a0, a1, t0, t1) => ccw([P(a0, t0), P(a1, t0), P(a1, t1), P(a0, t1)].map(p => p.slice(0, 2)));
  const WHITE = '#f1efe8', TOP = '#e2dfd6', H = 1.2, hw = 3.6, land = 1.8, run = 2.6;
  let s = solid(box(-hw, hw, 0, land), 0, H, '#d9d6ce', TOP);
  for (let k = 0; k < 7; k++) s += solid(box(-hw + .4, hw - .4, land + k * run / 7, land + (k + 1) * run / 7), 0, H - k * H / 7, '#9fb39d', '#aec2ac');   // the steps (green-grey in the photo)
  for (const a of [-hw, hw]) { s += solid(box(a - .2, a + .2, 0, land + run), 0, .45, '#d9d6ce', TOP);
    s += stick(P(a, 0, H + .9), P(a, land, H + .9), .06, WHITE) + stick(P(a, land, H + .9), P(a, land + run, .9), .06, WHITE);
    for (let k = 0; k <= 5; k++) { const t = (land + run) * k / 5, z = t < land ? H : Math.max(.45, H - H * (t - land) / run); s += stick(P(a, t, Math.max(.45, z)), P(a, t, z + .9), .045, WHITE); } }
  s += solid(box(-2.3, 2.3, 0, 1.2), H + 3, H + 3.15, '#e4e2dc', '#d6d4cd');   // a small canopy
  return s;
}
TREE_CLEAR.push([219.5, -54.5, 5]);
// 工學大樓: eight storeys of white tile and window bands; a green roof with two long vaults, solar panels, plant at the east end
const ENG_ROOF = '#94bd9a', ENG_VAULT = '#d6c08a';
function engMain() {
  const b = findBuilding(ENG_MAIN); if (!b) return null;
  const ring = ccw(b.ring), F = 3.6, h = 8 * F, { c, ax } = b.obb, P = frame(c, ax, 1, 1).P;
  return obj(ring, h + 3, () => {
    let s = block(ring, 0, h, { shop: 'none', floor: F, facade: 'office', wall: '#f1f0ec', top: ENG_ROOF, bay: 2.4, glass: ['#55616a', '#5f6b73'], frame: '#f6f5f2' }).draw();
    s += vaultStrip(P, -46, 14, 4, 2, h, ENG_VAULT) + vaultStrip(P, -22, 46, -6, 2, h, ENG_VAULT);
    s += solarArray(P(-8, 13), ax, 8, 5, h);
    s += roofBox(P(30, -14), ax, 6, 3, h) + roofBox(P(39, -14), ax, 6, 3, h) + roofTanks(P(36, 5), ax, 3, h, .9, 1.8);
    s += solid(frame(P(-44, 12), ax, 6, 5).ring, h, h + 3, '#f1f0ec', '#e2e0da');   // stair and lift head house
    s += engEntrance() + engRecessEntrance();
    return s;
  });
}

LANDMARKS.push(
  { name: '驚聲紀念大樓', ids: [JS_TOWER, JS_ROUND, JS_TERRACE], build: chingSheng },
  { name: '工學大樓', ids: [ENG_MAIN], build: engMain },
  { name: '工學館', ids: [ENG], build: engHall },
  { name: '建築館', ids: [ARCH], build: plainHall(ARCH, 4, 3.8, { facade: 'office', wall: '#f2f1ec', top: '#d6d4ce', bay: 3, glass: ['#6a7378', '#737c80'], frame: '#f6f5f2', trim: '#e6e5e0' }) },
);
