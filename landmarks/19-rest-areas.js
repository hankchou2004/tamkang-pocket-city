/* ====================== District 19: rest areas and the Japanese garden ======================
   From 淡江時報 (read as PDFs; photos viewed only, not stored):
     文學館南側休憩區 (the 文化休憩區 / pedestrian zone between 文學館, 會文館 and 傳播館): 16754 — the T-shaped road there
       made a pedestrian zone (2010); 30211 — paved with black and white permeable bricks (2014); 30191, 52270 — wooden
       tables under the banyans, the waffle shop and 全家 beside it; 33950 photo — a dark and light grey chequer of bricks, a
       row of red-brown picnic tables (bench and table in one, A-frame legs) along its edge.
     商管大樓北側休憩區: 33446 (2016) — a pedestrian zone with seats made north of 商管大樓 in place of parking; its photos:
       red-brown picnic tables on grey paving, a kerbed lawn with tall trees, a blue-green painted walk beside the road,
       black cast-iron lamp posts.
     日式庭園: nothing found that describes it (only passing mentions of a "Japanese-style" garden): drawn as 示意 — raked
       gravel, stepping stones, rocks, two stone lanterns and pruned pines.
   Outlines from OpenStreetMap; the tables' number and places, the chequer's size and the walk's width are 推定. */
function picnicTable(c, u) {   // a red-brown picnic table, its benches joined to it, A-frame legs; u: along its length
  const n = [-u[1], u[0]], P = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], R = (a0, a1, b0, b1) => ccw([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)]), W = '#8a4a32';
  let s = solid(R(-.9, .9, -.38, .38), .72, .77, W, '#9a5a40');
  for (const b of [-.7, .7]) s += solid(R(-.9, .9, b - .14, b + .14), .42, .46, W, '#9a5a40');
  for (const a of [-.65, .65]) for (const b of [-.75, .75]) s += stick([...P(a, b), 0], [...P(a, b * .1), .74], .035, '#6e3a28');
  return s;
}
const areaOfRing = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
function chequer(ring, size, a, b) {   // a paving of two tones in squares, clipped to the outline by their middles
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]); let s = shape(atZ(ccw(ring), .05), a, .3);
  for (let x = Math.min(...xs); x < Math.max(...xs); x += size) for (let y = Math.min(...ys); y < Math.max(...ys); y += size) {
    if ((Math.round(x / size) + Math.round(y / size)) % 2 || !inPolyK([x + size / 2, y + size / 2], ring)) continue;
    s += shape(atZ(ccw([[x, y], [x + size, y], [x + size, y + size], [x, y + size]]), .06), b, 0); }
  return s;
}
const LIT_REST = [[107.2, 148.7], [120.3, 137.2], [111.9, 127.0], [145.6, 99.5], [135.6, 87.1], [102.2, 114.4], [81.0, 90.5], [68.3, 100.2]];
function litRest() {
  const r = ccw(LIT_REST);
  return obj(r, 1, () => {
    let s = chequer(r, 1.5, '#7d7f7e', '#bdbbb4');   // softer than black and white: the map's colours stay muted
    // tables along the walk, in two rows (the photo shows a row along the paving's edge)
    for (let k = 0; k < 4; k++) { const t = (k + .5) / 4, p = [81 + (102.2 - 81) * t, 90.5 + (114.4 - 90.5) * t]; s += picnicTable([p[0] + 3.2, p[1] - 2.6], [.66, .75]); }
    for (let k = 0; k < 3; k++) { const t = (k + .5) / 3, p = [111.9 + (145.6 - 111.9) * t, 127 + (99.5 - 127) * t]; s += picnicTable([p[0] - 2.8, p[1] - 3.2], [.77, -.63]); }
    return s;
  });
}
const BIZ_REST = [[222.9, 159.7], [247.1, 143.9], [259.3, 126.3], [263.3, 112.4], [214.0, 149.6]];
function bizRest() {
  const r = ccw(BIZ_REST), road = [[222.9, 159.7], [247.1, 143.9], [259.3, 126.3], [263.3, 112.4]];
  return obj(r, 1, () => {
    let s = shape(atZ(r, .05), '#a7a5a0', .3);
    for (let i = 0; i < road.length - 1; i++) {   // the blue-green painted walk along the road side
      const a = road[i], b = road[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [u[1], -u[0]];
      const inn = [a[0] - n[0] * 1.8, a[1] - n[1] * 1.8], inb = [b[0] - n[0] * 1.8, b[1] - n[1] * 1.8], m = [(a[0] + b[0]) / 2 - n[0], (a[1] + b[1]) / 2 - n[1]];
      const k = inPolyK(m, r) ? 1 : -1, q0 = [a[0] - n[0] * 1.8 * k, a[1] - n[1] * 1.8 * k], q1 = [b[0] - n[0] * 1.8 * k, b[1] - n[1] * 1.8 * k];
      s += shape(atZ(ccw([a, b, q1, q0]), .07), '#4f9a95', .2);
      for (let d = 4; d < L - 2; d += 12) { const q = [a[0] + u[0] * d - n[0] * 2.2 * k, a[1] + u[1] * d - n[1] * 2.2 * k];   // black cast-iron lamp posts
        s += stick([...q, 0], [...q, 3.6], .06, '#2b2b2d') + ball([...q, 3.75], .18, soft(LIT_LANTERN), .15); }
    }
    const c = avg(r); for (const [dx, dy] of [[-8, 3], [-3, 0], [2, -3], [7, -6], [-5, -4], [0, -7]]) s += picnicTable([c[0] + dx, c[1] + dy], [.82, -.57]);
    return s;
  });
}
const JP_GARDEN = [[116.6, -147.5], [146.2, -170.6], [138.4, -182.1], [111.0, -158.3]];
for (const p of [[121, -157], [131, -165], [139, -171]]) TREE_CLEAR.push([p[0], p[1], 2]);
function japaneseGarden() {   // 示意: nothing seen of it
  const r = ccw(JP_GARDEN), c = avg(r);
  return obj(r, 4, () => {
    let s = shape(atZ(r, .06), '#d8d3c6', .3);                                                              // raked gravel
    for (let k = -4; k <= 4; k++) { const p = [c[0] + .79 * k * 2.2, c[1] - .62 * k * 2.2]; s += shape(atZ(polygon(p[0], p[1], .45, 7), .08), '#9a958a', .2); }   // stepping stones
    for (const [dx, dy, rr] of [[-6, 3, .9], [5, -4, 1.1], [8, 2, .7], [-9, -2, .8]]) s += ball([c[0] + dx, c[1] + dy, .3], rr, soft('#8d8a84'), .3);   // rocks
    for (const [dx, dy] of [[-3, 5], [6, -6]]) { const q = [c[0] + dx, c[1] + dy];                         // stone lanterns
      s += solid(polygon(q[0], q[1], .25, 6), 0, .9, '#a7a39a', '#b5b1a8') + solid(polygon(q[0], q[1], .45, 6), .9, 1.3, '#b5b1a8', '#bdb9b0') + solid(polygon(q[0], q[1], .55, 6), 1.3, 1.45, '#8d8a84', '#99968f'); }
    for (const [dx, dy] of [[-10, 0], [10, -2], [0, 7]]) { const q = [c[0] + dx, c[1] + dy];               // pruned pines: a short trunk, cloud-like pads
      s += stick([...q, 0], [...q, 2.2], .14, '#6b5544');
      for (const [ox, oy, z, rr] of [[0, 0, 2.6, 1.1], [.9, .4, 1.8, .8], [-.8, -.3, 1.5, .7]]) s += ball([q[0] + ox, q[1] + oy, z], rr, soft('#4f7a4a'), .3); }
    return s;
  });
}
LANDMARKS.push(
  { name: '文學館南側休憩區', ids: [], build: litRest },
  { name: '商管大樓北側休憩區', ids: [], build: bizRest },
  { name: '日式庭園', ids: [], build: japaneseGarden },
);
