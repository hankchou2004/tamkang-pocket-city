/* ====================== District 14: gardens, lawns and paths ======================
   After photos the user supplied (viewed only, not stored). Outlines and paths from OpenStreetMap (歐式花園, 情人道, the
   福園 pond); what stands in them is placed by eye (示意) unless said otherwise. */

// 情人道 (two photos; OSM footway 情人道): a path of grey stones set in rounded cobbles under two rows of trees, beside
// the 宮燈 halls, flower beds along it. Drawn as a cobbled band along the OSM way, about 3 m wide (read from the photos).
const LOVERS_LANE = [[-7, -8], [-64, 38], [-96, 65]];
function loversLane() {
  const W = 3.0, segs = [];
  for (let i = 0; i < LOVERS_LANE.length - 1; i++) {
    const a = LOVERS_LANE[i], b = LOVERS_LANE[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]];
    segs.push({ a, b, L, d, n, ring: ccw([[a[0] + n[0] * W / 2, a[1] + n[1] * W / 2], [b[0] + n[0] * W / 2, b[1] + n[1] * W / 2], [b[0] - n[0] * W / 2, b[1] - n[1] * W / 2], [a[0] - n[0] * W / 2, a[1] - n[1] * W / 2]]) });
  }
  return segs.map(sg => obj(sg.ring, .3, () => {
    let s = shape(atZ(sg.ring, .08), '#a8a196', .3);
    for (let k = 0; k < sg.L / 1.1; k++) for (const t of [-.8, 0, .8]) {   // the set stones
      const q = [sg.a[0] + sg.d[0] * (k * 1.1 + (t ? .55 : 0)) + sg.n[0] * t, sg.a[1] + sg.d[1] * (k * 1.1 + (t ? .55 : 0)) + sg.n[1] * t];
      s += shape(atZ(polygon(q[0], q[1], .32, 7, k + t), .1), '#8d877d', 0);
    }
    return s;
  }));
}

// 歐式花園 (four photos and a 2025 Street View screenshot; OSM's garden way south-west of 陽光草坪, beside the concrete
// pergola): long curving beds of red flowers edged with clipped green hedges, a band of yellow-green shrubs, a white
// pergola and fence behind. OSM has a second 歐式花園 by 覺軒, which the user marked as wrong. The beds' layout is 示意.
function europeanGarden() {
  const c = [-48.5, -43.7], ax = [.8782, .4783], n = [-ax[1], ax[0]];
  const P = (s, t) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t];
  const band = (t0, t1, bow, s0 = -20, s1 = 20, N = 16) => {   // a bed curving across the garden
    const a = [], b = [];
    for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N, w = bow * Math.sin(i / N * Math.PI); a.push(P(s, t0 + w)); b.push(P(s, t1 + w)); }
    return ccw(a.concat(b.reverse()));
  };
  return obj(ccw([P(-24, -11), P(24, -11), P(24, 11), P(-24, 11)]), 1.2, () => {
    let s = '';
    // the heart-shaped bed of red and orange flowers in a clipped hedge, bands of purple leaves round it (the photos;
    // the user's red circle on the map puts it here, beside the concrete pergola)
    const hc = P(2.5, 1), hP = (a, b) => [hc[0] + ax[0] * a + n[0] * b, hc[1] + ax[1] * a + n[1] * b];
    const heart = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); return hP(x * .3, y * .3); });
    s += solid(ccw(toward(hc, heart, 1.35)), 0, .3, '#6e4f86', '#7a5a92') + solid(ccw(toward(hc, heart, 1.18)), 0, .33, '#5f8f45', '#6b9a4c') + solid(ccw(heart), 0, .38, '#c8553a', '#d2643d');
    return s;
  });
}

// the concrete pergola beside 歐式花園 (OSM roof w294616530; a 2025 Street View screenshot, the user's mark 1): weathered
// grey concrete posts carrying curved beams and slats over the path, long concrete benches between the posts, a white
// stone balustrade along the far side of the path. Posts every 3 m; height about 3 m (read from the photo).
const PERGOLA_1 = 'w294616530';
function concretePergola() {
  const b = findBuilding(PERGOLA_1); if (!b) return null;
  const { c, ax, L, W } = b.obb, n = [-ax[1], ax[0]], CON = '#c9c6bd', H = 3.0;
  const P = (s, t, z = 0) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t, z];
  return obj(ccw(b.ring), H + .5, () => {
    let s = '';
    for (let k = -L / 2 + .5; k <= L / 2 - .4; k += 3) {
      s += solid(ccw([P(k - .2, -W / 2 + .3), P(k + .2, -W / 2 + .3), P(k + .2, -W / 2 + .7), P(k - .2, -W / 2 + .7)].map(p => p.slice(0, 2))), 0, H, CON, CON);
      for (let i = 0; i < 6; i++) { const t0 = -W / 2 + .5 + i * (W - .6) / 6, t1 = t0 + (W - .6) / 6;   // the curved beam
        s += stick(P(k, t0, H + .25 * Math.sin(i / 6 * Math.PI)), P(k, t1, H + .25 * Math.sin((i + 1) / 6 * Math.PI)), .12, CON); }
      if (k < L / 2 - 3) s += solid(ccw([P(k + .5, -W / 2 + .9), P(k + 2.5, -W / 2 + .9), P(k + 2.5, -W / 2 + 1.4), P(k + .5, -W / 2 + 1.4)].map(p => p.slice(0, 2))), .3, .45, CON, '#d6d3cb');
    }
    for (let i = 1; i < 6; i++) { const t = -W / 2 + .5 + i * (W - .6) / 6; s += stick(P(-L / 2, t, H + .25 * Math.sin(i / 6 * Math.PI) + .1), P(L / 2, t, H + .25 * Math.sin(i / 6 * Math.PI) + .1), .06, CON); }
    s += rail(P(-L / 2, W / 2 - .1), P(L / 2, W / 2 - .1), 0, .9, '#ecebe6');
    return s;
  });
}

// 福園 (six photos; the pond is OSM water 福園): a rock garden with a cliff of grey stone behind the pond and waterfalls
// falling from it, pines and shrubs on the rocks, koi in the pond, a lawn in front crossed by stepping stones, a black
// boulder carved 福園 and two plaques by the road, the lawn held up by a low stone wall. The cliff stands on the pond's
// side away from the path (推定); its height, about 4 m, and the falls' places are read from the photos.
function fuyuanPines() {   // the pines on the rockery's top, each its own part
  const back = [[159, 66.5], [163, 62.5], [168, 61.2], [173, 60.8], [178, 61.5], [182, 64], [184, 67.5]], out = [];
  back.forEach((p, i) => { if (i % 2) return; const nx = i < back.length - 1 ? [back[i + 1][0] - p[0], back[i + 1][1] - p[1]] : [1, 0], L = Math.hypot(...nx) || 1, u = [nx[0] / L, nx[1] / L];
    const q = [p[0] + u[1] * 1.6, p[1] - u[0] * 1.6];
    out.push(obj(polygon(q[0], q[1], 1.2, 8), 6, () => { let s = stick([q[0], q[1], 3.8], [q[0], q[1], 5.0], .12, '#6d5646');
      for (const [dx, dz] of [[-.5, 4.6], [.5, 5.0], [0, 5.4]]) s += ball([q[0] + dx, q[1], dz], .7, soft('#3f6b45'), .3); return s; })); });
  return out;
}
function fuyuanGarden() {
  const back = [[159, 66.5], [163, 62.5], [168, 61.2], [173, 60.8], [178, 61.5], [182, 64], [184, 67.5]];
  const lawn = [[170, 78], [175, 79], [180, 78.5]];
  return obj(ccw([[156, 58], [187, 58], [187, 82], [156, 82]]), 5.5, () => {
    let s = '';
    back.forEach((p, i) => {   // the cliff: boulders stacked in two tiers
      const ax = i < back.length - 1 ? [back[i + 1][0] - p[0], back[i + 1][1] - p[1]] : [1, 0], L = Math.hypot(...ax) || 1, u = [ax[0] / L, ax[1] / L];
      s += boulder(p, u, 5.5, 3.2, 2.6 + (i % 3) * .5, '#7d7a73', i + 21);
      s += boulder([p[0] + u[1] * 1.2, p[1] - u[0] * 1.2], u, 4.2, 2.4, 4.0 + (i % 2) * .6, '#8a867e', i + 41);
      if (i % 2 === 1) for (const k of [-.4, .4]) { const q = [p[0] + u[0] * k - u[1] * .2, p[1] + u[1] * k + u[0] * .2];   // a waterfall
        s += shape([[q[0] - u[0] * .35, q[1] - u[1] * .35, .2], [q[0] + u[0] * .35, q[1] + u[1] * .35, .2], [q[0] + u[0] * .25, q[1] + u[1] * .25, 3.2], [q[0] - u[0] * .25, q[1] - u[1] * .25, 3.2]], '#e4eef0', .2); }

    });
    for (const [x, y, c] of [[165, 67, '#e46a2c'], [170, 66.5, '#f2f0ea'], [175, 67.4, '#e46a2c'], [178, 68, '#e46a2c']]) s += ball([x, y, .16], .25, soft(c), .1);   // koi
    for (let i = 0; i < 9; i++) { const q = [163 + i * 2.2, 75.5 + Math.sin(i) * .6]; s += shape(atZ(polygon(q[0], q[1], .45, 8), .06), '#b7b2a8', .2); }   // stepping stones
    s += boulder(lawn[1], [1, 0], 2.6, 1.4, 1.3, '#2f2e2d', 7) + solid(polygon(lawn[0][0], lawn[0][1], .45, 6), 0, .5, '#d9d5cc') + solid(polygon(lawn[2][0], lawn[2][1], .45, 6), 0, .5, '#d9d5cc');
    return s;
  });
}

// 海報街 (eight photos; OSM footway 海報街): the walk where clubs put up their posters, a row of green-framed notice boards
// on posts along it and flame trees (鳳凰木) behind them, red in early summer; on fair days a row of red-and-white tents
// (left out). Boards every 4 m and trees every 9 m along the OSM way, on its north-west side (推定).
const POSTER_ST = [[75, -25], [110, 22], [121, 37]];
function posterStreet() {
  const out = [];
  for (let i = 0; i < POSTER_ST.length - 1; i++) {
    const a = POSTER_ST[i], b = POSTER_ST[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]];
    const at = (s, t) => [a[0] + d[0] * s + n[0] * t, a[1] + d[1] * s + n[1] * t];
    out.push(obj(ccw([at(0, 2.5), at(L, 2.5), at(L, 9), at(0, 9)]), 7, () => {
      let s = '';
      for (let k = 2; k < L - 1; k += 4) {   // the boards
        const p = at(k, 3.2), q0 = at(k - 1.5, 3.2), q1 = at(k + 1.5, 3.2);
        for (const q of [q0, q1]) s += stick([q[0], q[1], 0], [q[0], q[1], 2.0], .05, '#3f6d55');
        s += shape([[...q1, .8], [...q0, .8], [...q0, 1.9], [...q1, 1.9]], '#3f6d55', .2) + shape([[...at(k + 1.35, 3.17), .9], [...at(k - 1.35, 3.17), .9], [...at(k - 1.35, 3.17), 1.8], [...at(k + 1.35, 3.17), 1.8]], '#ece9df', .1);
      }
      return s;
    }));
  }
  const red = SEASON.id === 'summer';   // the flame trees, each its own part (after the boards, which keep #0, #1)
  for (let i = 0; i < POSTER_ST.length - 1; i++) {
    const a = POSTER_ST[i], b = POSTER_ST[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]];
    for (let k = 4; k < L - 2; k += 9) { const p = [a[0] + d[0] * k + n[0] * 6.5, a[1] + d[1] * k + n[1] * 6.5];
      out.push(treePart(p, 3.2, [[0, 0, 4, 2.2], [1.6 * d[0], 1.6 * d[1] + .4, 4, 1.6], [-1.5 * d[0], -1.5 * d[1] - .3, 4, 1.7]], red ? '#d4472f' : '#6f9a50', '#7a6352', .2)); }
  }
  return out;
}

// 陽光草坪 (seven photos; OSM grass 陽光草坪): a big lawn ringed with tall trees, a red steel pergola with vines over a brick
// path and white stone benches, a round stone table with stools under the trees. The pergola along the lawn's south-west
// edge and the table's place are 示意; the pergola about 14 m by 3 m, 2.6 m high (read from the photos).
function sunnyLawn() {
  const c = [-70.1, -15.6], ax = [-.62, .79], n = [.79, .62], L = 14, W = 3, H = 2.6, RED_STEEL = '#c8352c';
  const P = (s, t, z = 0) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t, z];
  const fp = ccw([P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, W / 2), P(-L / 2, W / 2)].map(p => p.slice(0, 2)));
  return obj(ccw([P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, 18), P(-L / 2, 18)].map(p => p.slice(0, 2))), H + .5, () => {
    let s = shape(atZ(fp, .06), '#b5664a', .3);   // the brick path
    for (let k = -L / 2; k <= L / 2 + .01; k += 2) for (const t of [-W / 2, W / 2]) s += stick(P(k, t, 0), P(k, t, H), .06, RED_STEEL);
    for (const t of [-W / 2, W / 2]) s += stick(P(-L / 2, t, H), P(L / 2, t, H), .06, RED_STEEL);
    for (let k = -L / 2; k <= L / 2 + .01; k += .9) s += stick(P(k, -W / 2 - .3, H + .1), P(k, W / 2 + .3, H + .1), .04, RED_STEEL);
    for (let k = -L / 2 + 1; k < L / 2; k += 2.6) s += ball(P(k, (k % 2 ? .6 : -.5), H + .35), .7, soft('#6c8f4c'), .3);   // the vines
    for (const k of [-4, 0, 4]) s += solid(ccw([P(k - .8, W / 2 - .7), P(k + .8, W / 2 - .7), P(k + .8, W / 2 - .3), P(k - .8, W / 2 - .3)].map(p => p.slice(0, 2))), 0, .45, '#ecebe6');   // benches
    const tb = [-52, -20];   // the stone table and stools
    s += solid(polygon(tb[0], tb[1], .55, 12), 0, .75, '#d9d6cf', '#e6e3dc');
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; s += solid(polygon(tb[0] + Math.cos(a) * 1.1, tb[1] + Math.sin(a) * 1.1, .22, 8), 0, .45, '#d9d6cf'); }
    return s;
  });
}

LANDMARKS.push(
  { name: '情人道', ids: [], build: loversLane },
  { name: '歐式花園', ids: [], build: europeanGarden },
  { name: '水泥花架', ids: [PERGOLA_1], build: concretePergola },
  { name: '福園', ids: [], build: () => [fuyuanGarden(), ...fuyuanPines()] },
  { name: '海報街', ids: [], build: posterStreet },
  { name: '陽光草坪', ids: [], build: sunnyLawn },
);
TREE_CLEAR.push([-48.5, -43.7, 14], [-46, -48, 9], [171, 70, 14], [-45, -8, 17], [-70, -15.6, 7]);   // 陽光草坪: an open lawn, the pergola clear   // the formal garden and the rock garden stand in the open
