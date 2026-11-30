/* ====================== District 13: walls, murals and signs along the campus roads ======================
   Places from OpenStreetMap (the artwork / information nodes the scene keeps), shapes after photos the user supplied
   (viewed only, not stored). Which way each one faces is read from the map (the road it stands by) and is 推定. */

// a flat panel standing upright: centre c (plan), facing f (unit, plan), w wide, from z0 to z1, d in front of c
function uprightPanel(c, f, w, z0, z1, col, d = 0, lw = .3) {
  const u = [-f[1], f[0]], p = (a, z) => [c[0] + u[0] * a + f[0] * d, c[1] + u[1] * a + f[1] * d, z];
  return shape([p(w / 2, z0), p(-w / 2, z0), p(-w / 2, z1), p(w / 2, z1)], col, lw);
}
// a box in plan around c, turned to face f: w across, dp deep (back from c by back)
const facingBox = (c, f, w, dp, back = 0) => { const u = [-f[1], f[0]], P = (a, b) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b];
  return ccw([P(-w / 2, -back), P(w / 2, -back), P(w / 2, -back - dp), P(-w / 2, -back - dp)]); };

// 淡江大學花牆 (five photos): a long retaining wall by the road below 覺軒, planted all over in green, with red and pink
// flowers in five long lines like a music staff and a treble clef at its end; in front a stone-grey sign, TAMKANG
// UNIVERSITY 淡江大學, on three dark posts, a clipped hedge and a row of white stones. Height about 4 m, length about
// 60 m and its gentle curve read from the photos; it runs along the road (推定 from the map).
function flowerWall() {
  const c = [-161, 67.3], ax = [-.33, .94], f = [-.94, -.33], L = 60, H = 4.2, GREEN = '#5d8a4c', RED = '#c4473d', PINK = '#d8798a';
  const at = (s, b) => { const bow = 1.6 * (1 - (2 * s / L) ** 2); return [c[0] + ax[0] * s + f[0] * (b + bow), c[1] + ax[1] * s + f[1] * (b + bow)]; };   // bowed toward the road
  const N = 16, front = Array.from({ length: N + 1 }, (_, i) => at(-L / 2 + L * i / N, 0)), back = front.map((p, i) => at(-L / 2 + L * i / N, -1.6)).reverse();
  const fp = ccw(front.concat(back));
  return obj(fp, H + .4, () => {
    let s = solid(fp, 0, H, GREEN, mix(GREEN, '#ffffff', .1));
    for (let k = 0; k < 5; k++) {   // the staff: five lines of flowers along the face, each a run of short bands
      const z = 1.3 + k * .55;
      for (let i = 0; i < N; i++) { const a = front[i], b = front[i + 1], o = 1.0 + .02;
        const q = (p, zz) => [c[0] + (p[0] - c[0]), c[1] + (p[1] - c[1]), zz].map((v, j) => j < 2 ? v + f[j] * .03 : v);
        if ((i + k) % 4 !== 3) s += shape([q(b, z - .09), q(a, z - .09), q(a, z + .09), q(b, z + .09)], k % 2 ? PINK : RED, .2); }
    }
    const clef = at(L / 2 - 4, .05);   // the treble clef: a loop and a stroke at the end of the staff
    for (let i = 0; i < 14; i++) { const a0 = i / 14 * Math.PI * 2, a1 = (i + 1) / 14 * Math.PI * 2, r = .75;
      const P = a => [clef[0] + ax[0] * Math.cos(a) * r + f[0] * .05, clef[1] + ax[1] * Math.cos(a) * r + f[1] * .05, 2.2 + Math.sin(a) * r];
      s += stick(P(a0), P(a1), .1, RED); }
    s += stick([clef[0] + ax[0] * .3, clef[1] + ax[1] * .3, 1.2], [clef[0] + ax[0] * .3, clef[1] + ax[1] * .3, 3.7], .1, RED);
    // the sign on three posts, the hedge and the white stones in front
    const sc = at(-6, 2.2);
    for (const a of [-2.4, 0, 2.4]) s += stick([sc[0] + ax[0] * a, sc[1] + ax[1] * a, 0], [sc[0] + ax[0] * a, sc[1] + ax[1] * a, 1.0], .1, '#2f2f2f');
    s += solid(facingBox(sc, f, 6.4, .25, -.12), 1.0, 2.25, '#c9c6bd', '#d6d3cb');
    s += uprightPanel(sc, f, 5.6, 1.2, 2.05, '#bdbab1', .14, .2);
    for (let i = 0; i < N; i++) { const p = at(-L / 2 + L * (i + .5) / N, .8); s += ball([p[0], p[1], .35], .55, soft('#4f7a40'), .2); }
    for (let i = 0; i < 40; i++) { const p = at(-L / 2 + L * (i + .5) / 40, 1.6); s += ball([p[0], p[1], .12], .22, soft('#ece9e1'), .1); }
    return s;
  });
}

// 三化牆 (four photos): a mosaic mural set in a grey granite retaining wall beside a flight of steps: blue and yellow sky,
// a red sun, a globe of grid lines with an @ in yellow, the world's lands in green and a dark figure, in a white frame;
// steel bollards and round planters in front. The mural about 6 m by 3 m, the wall about 2.8 m high (read from the
// photos); the side it faces is 推定 (toward the road).
function sanhuaWall() {
  const c = [-204.2, 168.4], f = [-.81, -.58], GRANITE_W = '#8e8b86';
  const fp = facingBox(c, f, 14, 1.2, -.2);
  return obj(fp, 3.2, () => {
    let s = solid(fp, 0, 2.8, GRANITE_W, '#7d9a62');
    s += uprightPanel(c, f, 6.4, .5, 3.4 - .5, '#f1efe8', .22);                       // the white frame
    s += uprightPanel(c, f, 6.0, 1.75, 2.75, '#3f5fa8', .24, .15) + uprightPanel(c, f, 6.0, 1.6, 1.75, '#e7c64a', .24, .1);   // sky
    s += uprightPanel(c, f, 6.0, .7, 1.6, '#e8cfd4', .24, .1);                         // the grid's pale ground
    const u = [-f[1], f[0]], P = (a, z) => [c[0] + u[0] * a + f[0] * .26, c[1] + u[1] * a + f[1] * .26, z];
    s += shape(Array.from({ length: 10 }, (_, i) => { const t = Math.PI * i / 9; return P(-Math.cos(t) * .55, 1.75 + Math.sin(t) * .45); }), '#d9452f', .15);   // the sun
    for (const [a, w, z0, z1] of [[-1.6, 1.4, .75, 1.15], [.6, 2.2, .78, 1.2], [1.9, 1.0, 1.0, 1.3]]) s += shape([P(a - w / 2, z0), P(a + w / 2, z0), P(a + w / 2, z1), P(a - w / 2, z1)], '#4d8a4f', .15);   // lands
    s += shape([P(-.25, 1.3), P(.25, 1.3), P(.25, 1.62), P(-.25, 1.62)], '#e7c64a', .15);   // the @
    s += stick(P(-2.1, .75), P(-2.1, 1.55), .12, '#4a5568');                           // the figure
    // the steps beside it, the bollards and planters in front
    const st = [c[0] + u[0] * 5.8, c[1] + u[1] * 5.8];
    for (let k = 0; k < 6; k++) s += solid(facingBox([st[0] + f[0] * (1.2 - k * .35), st[1] + f[1] * (1.2 - k * .35)], f, 2.6, .35), 0, (k + 1) * .44, '#8d8a85', '#a4a19b');
    for (const a of [-3, -1, 1, 3]) { const p = [c[0] + u[0] * a + f[0] * 2.4, c[1] + u[1] * a + f[1] * 2.4];
      s += solid(polygon(p[0], p[1], .4, 10), 0, .45, '#e9e6de', '#e9e6de') + ball([p[0], p[1], .7], .42, soft('#5f8f4a'), .2);
      s += stick([p[0] + u[0] * 1, p[1] + u[1] * 1, 0], [p[0] + u[0] * 1, p[1] + u[1] * 1, .9], .07, '#b9bcbf'); }
    return s;
  });
}

// 淡江大學校園地圖 (a Street View screenshot): the campus map board at the corner of the road, a white map panel in a red
// frame on two red posts, the lawn and trees behind. About 2.4 m wide, its top about 2 m up (read from the screenshot);
// facing the road (推定).
function campusMapBoard() {
  const c = [-159.1, 193.2], f = [.65, -.76], u = [-f[1], f[0]], RED_F = '#b8433b';
  return obj(facingBox(c, f, 3, 1, -.5), 2.2, () => {
    let s = '';
    for (const a of [-1.25, 1.25]) s += stick([c[0] + u[0] * a, c[1] + u[1] * a, 0], [c[0] + u[0] * a, c[1] + u[1] * a, 2.05], .07, RED_F);
    s += solid(facingBox(c, f, 2.6, .12, -.06), .7, 2.05, RED_F, RED_F);
    s += uprightPanel(c, f, 2.3, .82, 1.92, '#eef0ec', .07, .2);
    s += uprightPanel(c, f, 1.4, 1.1, 1.6, '#9fc0a0', .08, .1) + uprightPanel(c, f, .5, 1.7, 1.82, '#b8433b', .08, .1);   // the plan, its title
    return s;
  });
}

// 克難坡 (OSM w205017628, five photos): the long straight flight of stone steps up to the campus, about 60 m, grey stone
// treads between low stone curbs, a red steel handrail down the middle, trees and slope on both sides. The real campus
// is on a hill and the map is flat, so the flight is drawn flat: its treads as bands on the ground, the curbs and the
// red rail at their own height. Its width, about 4.5 m, is read from the photos.
// The two flights, either side of 水源街一段83巷 (the user's note), are parts of their own; where they lie is where the
// user had placed the whole flight on the development page (turned 5°, 95% long), now written in here.
const KN_A = [-208.28, 156.26], KN_B = [-256.94, 127.02];
for (let k = 0; k <= 15; k++) TREE_CLEAR.push([KN_A[0] + (KN_B[0] - KN_A[0]) * k / 15, KN_A[1] + (KN_B[1] - KN_A[1]) * k / 15, 3.2]);   // no tree on the steps
function kenanSteps() {
  const a = KN_A, b = KN_B, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ax = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-ax[1], ax[0]], W = 4.5;
  const P = (s, t, z = 0) => [a[0] + ax[0] * s + n[0] * t, a[1] + ax[1] * s + n[1] * t, z];
  const band = (s0, s1, t0, t1) => ccw([P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)].map(p => p.slice(0, 2)));
  const FLIGHTS = [[0, 40.95], [43.8, L]];   // a gap of about 3 m where the lane's line crosses (read from the map)
  return FLIGHTS.map(([f0, f1]) => obj(band(f0, f1, -W / 2 - .5, W / 2 + .5), 1.2, () => {
    let out = solid(band(f0, f1, -W / 2, W / 2), 0, .06, '#8f8b84', '#9b978f');
    for (let s0 = f0; s0 < f1 - .06; s0 += .42) out += shape([P(s0, -W / 2, .07), P(s0 + .06, -W / 2, .07), P(s0 + .06, W / 2, .07), P(s0, W / 2, .07)].reverse(), '#7c7871', 0);   // the tread edges
    for (const t of [-1, 1]) out += solid(band(f0, f1, t * W / 2, t * (W / 2 + .45)), 0, .45, '#a39f97', '#b3afa7');                           // the curbs
    out += stick(P(f0 + .3, 0, .95), P(f1 - .3, 0, .95), .05, '#c8352c');                                                                    // the red rail
    for (let s0 = f0 + .3; s0 <= f1 - .3 + 1e-6; s0 += Math.max(1, (f1 - f0 - .6) / Math.max(1, Math.round((f1 - f0 - .6) / 2.4)))) out += stick(P(s0, 0, .06), P(s0, 0, .95), .035, '#c8352c');
    return out;
  }));
}

// 地球村雕像 (OSM node 4492221397, two photos): in the garden in front of 紹謨紀念游泳館's glass front, a group of polished
// steel forms, tall flat slabs, rings and balls, standing among clipped hedges laid out in curves, a dark stone with an
// inscription at the front. The forms are 2 to 3.5 m high; their number and places are 示意 (illustrative), the group
// faces the path (推定).
function globalVillage() {
  const c = [-127.1, 209.1], f = [-.56, -.83], u = [-f[1], f[0]], STEEL = '#c6ccd0';
  // the layout the user set on the development page: 0.7 along the south-west / north-east line, 1.4 across it; the pieces
  // move apart or together that way, each keeping its own shape
  const SQ = ([x, y, z]) => { const dx = x - c[0], dy = y - c[1], l = (dx + dy) * Math.SQRT1_2 * .7, w = (dy - dx) * Math.SQRT1_2 * 1.4;
    return [c[0] + (l - w) * Math.SQRT1_2, c[1] + (l + w) * Math.SQRT1_2, z]; };
  const P = (a, b, z = 0) => SQ([c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b, z]);
  return obj(polygon(c[0], c[1], 8, 12), 3.8, () => {
    let s = '';
    for (let k = 0; k < 18; k++) { const t = k / 18 * Math.PI * 2, r = 5.5 + Math.sin(t * 3) * .9; s += ball(SQ([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, .35]), .6, soft('#9fb54e'), .2); }   // the hedges
    for (const [x, y] of [[-2, 1], [1.5, -.5], [0, 2.5], [3, 2], [-3.5, -1.5]]) s += ball(P(x, y, .3), .5, soft('#5f8f45'), .2);
    for (const [x, y, w, h] of [[-2.6, .4, .9, 2.6], [-1.2, -.6, .7, 3.4], [.4, .6, 1.1, 2.2], [1.9, -.3, .7, 3.0], [3.2, .8, .8, 2.4]]) {   // the slabs
      const q = SQ([c[0] + u[0] * x + f[0] * y, c[1] + u[1] * x + f[1] * y, 0]);
      s += solid(ccw([[q[0] - u[0] * w / 2 - f[0] * .1, q[1] - u[1] * w / 2 - f[1] * .1], [q[0] + u[0] * w / 2 - f[0] * .1, q[1] + u[1] * w / 2 - f[1] * .1], [q[0] + u[0] * w / 2 + f[0] * .1, q[1] + u[1] * w / 2 + f[1] * .1], [q[0] - u[0] * w / 2 + f[0] * .1, q[1] - u[1] * w / 2 + f[1] * .1]]), 0, h, STEEL, '#dfe3e5');
    }
    for (const [x, y, r] of [[-.3, 1.8, .55], [2.6, 1.6, .45]]) {   // the rings
      for (let i = 0; i < 14; i++) { const t0 = i / 14 * Math.PI * 2, t1 = (i + 1) / 14 * Math.PI * 2; s += stick(P(x + Math.cos(t0) * r, y, 1 + r + Math.sin(t0) * r), P(x + Math.cos(t1) * r, y, 1 + r + Math.sin(t1) * r), .07, STEEL); }
      s += stick(P(x, y, 0), P(x, y, 1), .05, STEEL);
    }
    s += ball(P(-3.6, 1.2, .55), .55, soft(STEEL), .2) + ball(P(1.0, 2.6, .45), .45, soft(STEEL), .2);
    s += solid(polygon(...P(0, 4.3).slice(0, 2), .9, 7), 0, .8, '#4a4c4e', '#55585a');   // the inscribed stone
    return s;
  });
}

LANDMARKS.push(
  { name: '淡江大學花牆', ids: [], build: flowerWall },
  { name: '三化牆', ids: [], build: sanhuaWall },
  { name: '淡江大學校園地圖', ids: [], build: campusMapBoard },
  { name: '克難坡', ids: [], build: kenanSteps },
  { name: '地球村雕像', ids: [], build: globalVillage },
);
