/* ====================== District 12: the aircraft on show and the clock tower ======================
   Places from OpenStreetMap (historic=aircraft nodes; 鐘塔 w299619781, a building the scene left out), turned into plot
   metres with the same projection as the scene (tools/build.py campus_extras lists them for the campus list).
   Shapes after photos the user supplied (viewed only, not stored): 2015 photos of the Cessna 206, the PL-1 and the
   F-100A, two of the UH-1H (淡江時報, when it was craned in beside the F-100A, and a later one), a 2025 Street View
   screenshot and an older photo of the clock tower. Sizes are the real aircraft's; which way each one points is
   推定 (assumed): noses away from the row, the row as OpenStreetMap places them. */

// a frame for one aircraft: c its middle on the ground, f the way its nose points; A(s, t, z): s ahead, t to its left
const airFrame = (c, f) => { const n = [-f[1], f[0]]; return (s, t, z) => [c[0] + f[0] * s + n[0] * t, c[1] + f[1] * s + n[1] * t, z]; };
// a fuselage: stations [s, half width, centre height, half height], nose to tail; col(i) the colour between i and i+1
function fuselage(A, st, col, N = 10) {
  const rings = st.map(([s, w, zc, h]) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return A(s, w * Math.cos(a), zc + h * Math.sin(a)); }));
  let out = '';
  for (let i = 0; i < rings.length - 1; i++) out += loft(rings[i], rings[i + 1], n => tone(n, soft(col(i))));
  out += shape(rings[0], col(0), .4) + shape(rings[rings.length - 1].slice().reverse(), col(rings.length - 2), .4);
  return out;
}
// a flat part (wing, tailplane) from its outline in (s, t), at height z, th thick
const airWing = (A, pts, z, th, col) => solid(ccw(pts.map(([s, t]) => A(s, t, 0).slice(0, 2))), z, z + th, col, mix(col, '#ffffff', .12));
// an upright part (fin) from its outline in (s, z), th thick, centred on t
function airFin(A, pts, th, col, t = 0) {
  const L = pts.map(([s, z]) => A(s, t + th / 2, z)), R = pts.map(([s, z]) => A(s, t - th / 2, z));
  return loft(L, R, n => tone(n, soft(col))) + shape(L, col, .4) + shape(R.slice().reverse(), col, .4);
}
const TYRE = '#2b2b2b', PROP = '#262626', GLASS_DK = '#3c4752';

// Cessna 206 (2015 photo): white high-wing single, a blue stripe along the side, dark side windows, two struts under the
// wing, fixed gear standing on low white blocks, a two-bladed propeller. 8.6 m long, 11 m span.
function cessna206(c, f) {
  const A = airFrame(c, f), W = '#f1f0ea', BLUE = '#3f8fc0';
  const out = fuselage(A, [[4.45, .12, 1.45, .12], [4.2, .45, 1.45, .45], [3.4, .62, 1.55, .6], [2.4, .64, 1.65, .72], [.4, .6, 1.65, .72],
    [-1.0, .45, 1.62, .5], [-3.0, .22, 1.75, .26], [-4.2, .1, 1.85, .12]], () => W);
  let s = out;
  for (const t of [1, -1]) {
    s += stick(A(3.7, .6 * t, 1.38), A(-3.0, .26 * t, 1.72), .045, BLUE);                         // the stripe
    s += shape([A(2.3, .66 * t, 1.78), A(.6, .63 * t, 1.78), A(.6, .63 * t, 2.2), A(2.0, .66 * t, 2.24)].map((p, i, a) => t > 0 ? p : a[a.length - 1 - i]), GLASS_DK, .3);
    s += stick(A(1.5, .6 * t, 1.15), A(1.9, 2.9 * t, 2.36), .05, W);                             // the strut
    s += stick(A(.7, .5 * t, 1.0), A(.45, 1.4 * t, .55), .06, W) + ball(A(.45, 1.4 * t, .55), .28, soft(TYRE), .2);
    s += solid(ccw([A(.95, 1.15 * t, 0), A(-.05, 1.15 * t, 0), A(-.05, 1.65 * t, 0), A(.95, 1.65 * t, 0)].map(p => p.slice(0, 2))), 0, .28, '#f2f0ea');
  }
  s += shape([A(3.4, .5, 2.05), A(2.4, .62, 2.3), A(2.4, -.62, 2.3), A(3.4, -.5, 2.05)], GLASS_DK, .3);   // the windscreen
  s += airWing(A, [[2.65, -5.5], [1.25, -5.5], [1.25, 5.5], [2.65, 5.5]], 2.36, .13, W);
  s += airWing(A, [[-3.45, -1.75], [-4.25, -1.6], [-4.25, 1.6], [-3.45, 1.75]], 1.8, .08, W);
  s += airFin(A, [[-3.1, 1.95], [-4.35, 1.95], [-4.35, 3.25], [-3.85, 3.25]], .08, W);
  s += stick(A(3.3, 0, 1.0), A(3.4, 0, .5), .06, W) + ball(A(3.4, 0, .5), .24, soft(TYRE), .2) + solid(ccw(rect(...A(3.4, 0, 0).slice(0, 2), .6, .6)), 0, .26, '#f2f0ea');
  s += stick(A(4.5, 0, 2.4), A(4.5, 0, .5), .07, PROP);                                           // the propeller
  return obj(ccw([A(5, -5.8, 0), A(-4.6, -5.8, 0), A(-4.6, 5.8, 0), A(5, 5.8, 0)].map(p => p.slice(0, 2))), 3.3, () => s);
}

// PL-1 (介壽號, 2015 photo): a small low-wing trainer, grey with an orange nose, wing tips and tail, a bubble canopy, blue
// and white stripes up the fin's leading edge. 6.1 m long, 8.5 m span.
function pl1(c, f) {
  const A = airFrame(c, f), G = '#a9adae', OR = '#e0673b';
  let s = fuselage(A, [[3.2, .1, 1.0, .1], [2.95, .36, 1.0, .36], [2.3, .5, 1.02, .5], [1.0, .52, 1.05, .55], [-.5, .42, 1.06, .46],
    [-2.0, .22, 1.15, .26], [-3.0, .08, 1.25, .1]], i => i < 2 ? OR : G);
  s += ball(A(.95, 0, 1.52), .42, soft('#b9c7c5'), .3) + ball(A(.25, 0, 1.5), .4, soft('#b9c7c5'), .3);   // the canopy
  s += airWing(A, [[1.45, -3.2], [.15, -3.2], [.15, 3.2], [1.45, 3.2]], .72, .12, G);
  for (const t of [1, -1]) {
    s += airWing(A, [[1.4, 3.2 * t], [.2, 3.2 * t], [.3, 4.25 * t], [1.25, 4.25 * t]], .72, .12, OR);   // the orange tips
    s += stick(A(.7, 1.15 * t, .72), A(.65, 1.25 * t, .2), .05, G) + ball(A(.65, 1.25 * t, .2), .18, soft(TYRE), .2);
  }
  s += airWing(A, [[-2.35, -1.4], [-3.0, -1.3], [-3.0, 1.3], [-2.35, 1.4]], 1.2, .07, OR);
  s += airFin(A, [[-2.3, 1.3], [-3.05, 1.3], [-3.05, 2.35], [-2.75, 2.35]], .07, OR);
  for (let k = 0; k < 4; k++) { const z = 1.4 + k * .24; s += stick(A(-2.3 - (z - 1.3) * .43 - .05, 0, z), A(-2.3 - (z - 1.3) * .43 - .05, 0, z + .12), .06, k % 2 ? '#f4f2ec' : '#2f4f9a'); }
  s += stick(A(2.4, 0, .75), A(2.45, 0, .18), .05, G) + ball(A(2.45, 0, .18), .15, soft(TYRE), .2);
  s += stick(A(3.25, 0, 1.85), A(3.25, 0, .15), .06, PROP);
  return obj(ccw([A(3.6, -4.5, 0), A(-3.3, -4.5, 0), A(-3.3, 4.5, 0), A(3.6, 4.5, 0)].map(p => p.slice(0, 2))), 2.6, () => s);
}

// F-100A (2015 photo; serial 31571): a silver swept-wing jet on its gear, the round nose intake ringed in red, a bubble
// canopy, the fin's rear edge in blue and white bands, Air Force roundels (left out). 14.4 m long, 11.6 m span.
function f100(c, f) {
  const A = airFrame(c, f), S = '#c3c7c8', RED = '#c43b30';
  let s = fuselage(A, [[7.3, .5, 1.95, .5], [7.0, .58, 1.95, .58], [5.5, .72, 2.0, .76], [2.0, .78, 2.05, .82], [-3.0, .78, 2.05, .82],
    [-6.3, .62, 2.05, .62], [-7.2, .56, 2.05, .56]], i => i === 0 ? RED : S, 12);
  s += shape(Array.from({ length: 12 }, (_, i) => { const a = -i / 12 * Math.PI * 2; return A(7.31, .38 * Math.cos(a), 1.95 + .38 * Math.sin(a)); }), '#2a2d30', .3);   // the intake
  s += ball(A(4.3, 0, 2.78), .46, soft('#a7b3b6'), .3) + ball(A(3.5, 0, 2.76), .44, soft('#a7b3b6'), .3);
  s += airWing(A, [[1.5, -.7], [-3.3, -5.8], [-4.4, -5.8], [-2.8, -.7], [-2.8, .7], [-4.4, 5.8], [-3.3, 5.8], [1.5, .7]], 1.75, .15, S);
  s += airWing(A, [[-5.2, -.5], [-7.0, -3.0], [-7.6, -3.0], [-7.1, -.5], [-7.1, .5], [-7.6, 3.0], [-7.0, 3.0], [-5.2, .5]], 2.1, .08, S);
  s += airFin(A, [[-4.6, 2.75], [-6.9, 2.75], [-7.6, 5.1], [-6.6, 5.1]], .12, S);
  for (let k = 0; k < 4; k++) {   // the bands up the fin's rear edge
    const z0 = 3.0 + k * .52, z1 = z0 + .26, b0 = -6.9 - (z0 - 2.75) * .3, b1 = -6.9 - (z1 - 2.75) * .3;
    for (const t of [.07, -.07]) s += shape([A(b0 + .55, t, z0), A(b0, t, z0), A(b1, t, z1), A(b1 + .55, t, z1)].map((p, i, a) => t > 0 ? p : a[a.length - 1 - i]), '#3b5c9e', .2);
  }
  for (const t of [1, -1]) s += stick(A(-1.0, 1.0 * t, 1.6), A(-1.0, 1.6 * t, .35), .08, S) + ball(A(-1.0, 1.6 * t, .35), .35, soft(TYRE), .2);
  s += stick(A(5.0, 0, 1.5), A(5.0, 0, .3), .08, S) + ball(A(5.0, 0, .3), .28, soft(TYRE), .2);
  return obj(ccw([A(7.6, -6, 0), A(-7.8, -6, 0), A(-7.8, 6, 0), A(7.6, 6, 0)].map(p => p.slice(0, 2))), 5.3, () => s);
}

// UH-1H (two photos: craned in beside the F-100A, and later): a Huey in rescue colours, the cabin yellow, the rear of the
// cabin, the tail boom and the fin red, red skids, the two-bladed main rotor and a small tail rotor. About 12.7 m long
// without the rotor, 14.6 m rotor. Where OpenStreetMap still has a C-45, moved 3.5 m aside, clear of the jet's tailplane (see AIRCRAFT).
function uh1h(c, f) {
  const A = airFrame(c, f), Y = '#e3c44a', R = '#c8452f';
  let s = fuselage(A, [[4.7, .3, 1.35, .35], [4.3, .9, 1.5, .75], [3.0, 1.25, 1.65, .95], [.5, 1.3, 1.7, 1.0], [-1.0, 1.1, 1.85, .9],
    [-2.0, .45, 2.15, .45], [-7.6, .25, 2.25, .25]], i => i < 3 ? Y : R, 12);
  for (const t of [1, -1]) {
    s += shape([A(4.1, .95 * t, 1.75), A(3.0, 1.27 * t, 1.75), A(3.0, 1.27 * t, 2.35), A(3.8, .9 * t, 2.25)].map((p, i, a) => t > 0 ? p : a[a.length - 1 - i]), GLASS_DK, .3);
    s += stick(A(2.8, 1.25 * t, .12), A(-1.6, 1.25 * t, .12), .06, R) + stick(A(2.8, 1.25 * t, .12), A(3.2, 1.25 * t, .35), .06, R);
    for (const q of [2.0, -.9]) s += stick(A(q, 1.25 * t, .12), A(q, .9 * t, .85), .05, R);
  }
  s += shape([A(4.55, .5, 1.6), A(4.0, .9, 2.25), A(4.0, -.9, 2.25), A(4.55, -.5, 1.6)], GLASS_DK, .3);   // the windscreen
  s += solid(ccw([A(1.0, -.5, 0), A(-1.6, -.5, 0), A(-1.6, .5, 0), A(1.0, .5, 0)].map(p => p.slice(0, 2))), 2.6, 3.1, R, '#9d3a2a');
  s += stick(A(0, 0, 3.1), A(0, 0, 3.55), .09, '#3c3c3c');
  const br = .5, d = [Math.cos(br), Math.sin(br)];   // the main rotor, at rest across the cabin
  s += stick(A(7.3 * d[0], 7.3 * d[1], 3.55), A(-7.3 * d[0], -7.3 * d[1], 3.55), .09, '#4a4a48');
  s += airFin(A, [[-7.0, 2.2], [-8.0, 2.2], [-8.45, 3.65], [-7.85, 3.65]], .1, R);
  s += stick(A(-7.9, -.15, 3.05 - .65), A(-7.9, -.15, 3.05 + .65), .05, '#4a4a48');                 // the tail rotor
  s += airWing(A, [[-5.2, -.9], [-5.7, -.9], [-5.7, .9], [-5.2, .9]], 2.2, .06, R);
  return obj(ccw([A(7.5, -7.5, 0), A(-8.6, -7.5, 0), A(-8.6, 7.5, 0), A(7.5, 7.5, 0)].map(p => p.slice(0, 2))), 3.8, () => s);
}

// the aircraft north-east of 海事博物館 (OpenStreetMap nodes), each with the way its nose points. The F-100A and the
// UH-1H follow a 2025 Street View screenshot from the walk beside them: in one line along the paved terrace, tail to
// tail, the F-100A's nose one way and the Huey's the other, its tail boom just in front of the jet's fin (so it stands a
// little to the side of the line). The two small ones (no view of their row) are 推定: side by side across it.
// r: how far around each the scene's trees give way
const AIRCRAFT = [['CESSNA 206', [221.26, 41.1], cessna206, [.72, .69], 5.5], ['PL-1', [213.87, 48.76], pl1, [.72, .69], 4.5],
  ['F-100A', [236.49, 25.4], f100, [.47, .88], 7.5], ['UH-1H', [235.2, 15.6], uh1h, [-.47, -.88], 7]];
for (const [, at, , , r] of AIRCRAFT) TREE_CLEAR.push([at[0], at[1], r]);

// 鐘塔 (OSM w299619781, 1983; a 2025 Street View screenshot and an older photo): on a round stone base of five steps, a
// tall white concrete pillar of two slabs, a square clock house on top with a clock face on each side, its cap jutting out
// and a small block above; a dark plaque low on the front. Height about 13.5 m, read against the five-storey 松濤館
// behind it. Which way the front faces (away from 松濤3館, toward the lawn) is 推定.
function clockTower() {
  const c = [206.17, -215.68], f = [.48, .88], u = [f[1], -f[0]];
  const P = (a, b) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b], sq = (cx, cy, w, d) => ccw([P(cx - w / 2, cy - d / 2), P(cx + w / 2, cy - d / 2), P(cx + w / 2, cy + d / 2), P(cx - w / 2, cy + d / 2)]);
  const CON = '#e6e4dc', CON_TOP = '#d4d1c8', STONE = '#9d9a92';
  return obj(polygon(c[0], c[1], 4.8, 16), 13.8, () => {
    let s = '';
    for (let k = 0; k < 5; k++) s += solid(polygon(c[0], c[1], 4.6 - k * .5, 24), k * .22, (k + 1) * .22, STONE, '#aeaba3');   // the steps
    s += solid(sq(0, .15, 1.3, .75), 1.1, 11.2, CON, CON_TOP) + solid(sq(.35, -.55, .85, .6), 1.1, 11.2, CON, CON_TOP);         // the two slabs
    s += shape([[...P(-.45, .54), 2.0], [...P(.45, .54), 2.0], [...P(.45, .54), 2.7], [...P(-.45, .54), 2.7]], '#3b3f44', .3);   // the plaque
    s += solid(sq(0, 0, 2.2, 2.2), 11.2, 11.4, CON, CON_TOP) + solid(sq(0, 0, 1.8, 1.8), 11.4, 12.5, CON, CON_TOP);
    s += solid(sq(0, 0, 2.5, 2.5), 12.5, 12.8, CON, CON_TOP) + solid(sq(0, 0, .8, .8), 12.8, 13.6, CON, CON_TOP);
    for (const [a, b, ea, eb] of [[0, .92, 1, 0], [0, -.92, -1, 0], [.92, 0, 0, -1], [-.92, 0, 0, 1]]) {   // the four clock faces
      const p = (x, z) => { const q = P(a + ea * x, b + eb * x); return [q[0], q[1], z]; }, o = P(a * 1.01, b * 1.01);
      s += shape([p(-.55, 11.4), p(.55, 11.4), p(.55, 12.4), p(-.55, 12.4)].map((q, i, arr) => ea + eb > 0 ? q : arr[arr.length - 1 - i]), '#f6f4ee', .3);
      s += stick([o[0], o[1], 11.9], [...P(a * 1.01 + ea * .3, b * 1.01 + eb * .3), 11.95], .03, '#2b2b2b') + stick([o[0], o[1], 11.9], [o[0], o[1], 12.3], .03, '#2b2b2b');
    }
    return s;
  });
}

LANDMARKS.push(
  ...AIRCRAFT.map(([name, at, build, nose]) => ({ name, ids: [], build: () => build(at, nose) })),
  { name: '鐘塔', ids: ['w299619781'], build: clockTower },
);
