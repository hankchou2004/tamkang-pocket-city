/* ====================== District 15: sculptures, fountains and a footbridge ======================
   Places from OpenStreetMap (the artwork nodes the scene keeps, 鳳凰噴水池, 景觀噴泉, 牧羊橋), shapes after photos the user
   supplied (viewed only, not stored). Sizes are read against people or benches in the photos; which way a sculpture
   faces is 推定 unless said. */
const BRONZE_DK = '#4a4744', GRANITE_PINK = '#e3c9bf', PALE_STONE = '#d8d4cb';
const boxAt = (P, a0, a1, b0, b1) => ccw([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)].map(p => p.slice(0, 2)));

// 黃河母親 (one photo): a reclining mother in pink granite, a baby lying on her, her hair and robe in long flowing waves,
// on a low grey granite base. About 2.6 m long, 1 m high.
function yellowRiverMother() {
  const c = [16, -95], ax = [.88, .47], n = [-ax[1], ax[0]], P = (s, t, z = 0) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t, z];
  return obj(polygon(c[0], c[1], 2, 8), 1.6, () => {
    let s = solid(boxAt(P, -1.6, 1.6, -.7, .7), 0, .55, '#9c9a95', '#a8a6a1');
    for (const [x, z, r] of [[-1.05, 1.35, .26], [-.8, 1.0, .34], [-.35, .9, .36], [.2, .82, .34], [.7, .78, .3], [1.15, .72, .24]]) s += ball(P(x, 0, z), r, soft(GRANITE_PINK), .3);   // head, body, robe
    s += ball(P(-.15, .05, 1.15), .2, soft(GRANITE_PINK), .2) + ball(P(.25, .05, 1.08), .18, soft(GRANITE_PINK), .2);   // the baby
    return s;
  });
}

// 閱讀的少女 (three photos): a bronze girl sitting at one end of a long stone bench, a book open on her knees, hedges and a
// white balustrade behind. The bench about 2.4 m long.
function readingGirl() {
  const c = [92, -46], f = [-.62, -.78], u = [-f[1], f[0]], P = (a, b, z = 0) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b, z];
  return obj(polygon(c[0], c[1], 2, 8), 1.4, () => {
    let s = solid(boxAt(P, -1.2, 1.2, -.25, .25), .3, .45, PALE_STONE, '#e2ded5');
    for (const a of [-.9, .9]) s += solid(boxAt(P, a - .15, a + .15, -.2, .2), 0, .3, '#bdb8ae');
    const g = -.7;   // the girl
    s += stick(P(g, 0, .5), P(g, 0, .95), .14, BRONZE_DK) + ball(P(g, 0, 1.08), .12, soft(BRONZE_DK), .2);
    s += stick(P(g, .02, .5), P(g, .38, .5), .08, BRONZE_DK) + stick(P(g, .38, .5), P(g, .45, .05), .06, BRONZE_DK);
    s += shape([P(g - .15, .3, .62), P(g + .15, .3, .62), P(g + .15, .1, .72), P(g - .15, .1, .72)], '#f0ece2', .2);   // the book
    for (let k = 0; k < 5; k++) s += ball(P(-1.6 + k * .8, -1.0, .45), .5, soft('#4f7d3e'), .2);   // hedge behind
    return s;
  });
}

// 維新勵學碑 (one photo): an upright inscribed stone tablet, rough-edged, among clipped hedges and a few rocks.
function weixinStele() {
  const c = [122, -68], f = [-.62, -.78], u = [-f[1], f[0]], P = (a, b, z = 0) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b, z];
  return obj(polygon(c[0], c[1], 2, 8), 2, () => {
    let s = solid(boxAt(P, -.5, .5, -.15, .15), 0, 1.7, '#a49d90', '#b2ab9e');
    s += boulder(P(-1.2, .3).slice(0, 2), u, .9, .6, .45, '#8f8a80', 3) + boulder(P(1.1, .4).slice(0, 2), u, .7, .5, .35, '#8f8a80', 5);
    for (let k = 0; k < 4; k++) s += ball(P(-1.8 + k * 1.2, -.9, .5), .55, soft('#4f7d3e'), .2);
    return s;
  });
}

// 福園金鷹銅雕 (one photo): a dark bronze eagle landing with its wings spread wide, on a white rock among flowers.
function fuyuanEagle() {
  const c = [170, 84];
  return obj(polygon(c[0], c[1], 1.6, 8), 2.2, () => {
    let s = boulder(c, [1, 0], 1.6, 1.2, .8, '#ecebe6', 9);
    s += ball([c[0], c[1], 1.15], .3, soft(BRONZE_DK), .2) + ball([c[0] + .15, c[1], 1.5], .14, soft(BRONZE_DK), .2);
    for (const sg of [1, -1]) s += shape([[c[0], c[1], 1.25], [c[0] - .2, c[1] + sg * .9, 1.9], [c[0] - .5, c[1] + sg * 1.0, 1.55], [c[0] - .25, c[1] + sg * .3, 1.1]], BRONZE_DK, .2);   // the wings
    return s;
  });
}

// 鳳凰噴水池 (one photo; OSM fountain): a round pool in a white stone rim about 0.5 m high, a ring of clipped hedge round
// it in the lawn.
function phoenixFountain() {
  const c = [9.85, -7.3], r = 5.25;
  return obj(polygon(c[0], c[1], r + 2, 16), 1, () => {
    let s = loft(atZ(polygon(c[0], c[1], r + .3, 32), 0), atZ(polygon(c[0], c[1], r + .3, 32), .5), n => tone(n, soft('#e6e3dc')));
    s += shape(atZ(polygon(c[0], c[1], r, 32), .3), '#7fa3a3', .3) + shape(atZ(polygon(c[0], c[1], r + .3, 32), .5), '#e6e3dc', 0);
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; s += ball([c[0] + Math.cos(a) * (r + 1.3), c[1] + Math.sin(a) * (r + 1.3), .4], .55, soft('#5f8f45'), .2); }
    return s;
  });
}

// 景觀噴泉 / 水舞廣場 (two photos; the OSM ring): a round, flat dancing-water plaza about 16 m across, grey paving in a
// darker ring with a low rim, dry between shows, steps up to the building beside it.
function waterDancePlaza() {
  const c = [155, -119.6], r = 8.0;
  return obj(polygon(c[0], c[1], r + .5, 20), .4, () =>
    solid(polygon(c[0], c[1], r + .3, 40), 0, .15, '#b9b4ab', '#c7c2b9') + shape(atZ(polygon(c[0], c[1], r - .6, 40), .16), '#a59f95', .3) +
    shape(atZ(polygon(c[0], c[1], r * .55, 32), .17), '#b5afa5', .2));
}

// 牧羊橋 (one photo; OSM footbridge): a short concrete footbridge over the ditch by 牧羊草坪, white balustrades on both
// sides. About 3 m wide (read from the photo).
function muyangBridge() {
  const a = [-2.2, -11.8], b = [9.6, -21.6], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]], W = 3;
  const P = (s, t) => [a[0] + d[0] * s + n[0] * t, a[1] + d[1] * s + n[1] * t];
  const fp = ccw([P(0, -W / 2), P(L, -W / 2), P(L, W / 2), P(0, W / 2)]);
  return obj(fp, 1.3, () => {
    let s = solid(fp, 0, .25, '#a7a39b', '#b3afa7');
    for (const t of [-W / 2 + .1, W / 2 - .1]) s += rail([...P(0, t), 0], [...P(L, t), 0], .25, 1.1, '#f1efe8');
    return s;
  });
}

// 旅者 (four photos): a dark bronze woman in a wide-brimmed hat and a long skirt, a suitcase in her hand, standing on a low
// plinth in the planted bed before 松濤館's entrance, pruned pines and rocks beside her. About 1.9 m tall.
function traveller() {
  const c = [187, -182], f = [-.48, -.88], u = [-f[1], f[0]], P = (a, b, z = 0) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b, z];
  return obj(polygon(c[0], c[1], 1.6, 8), 2.6, () => {
    let s = solid(boxAt(P, -.5, .5, -.4, .4), 0, .35, '#8d8a85', '#9c9993');
    s += loft(atZ(polygon(c[0], c[1], .32, 10), .35), atZ(polygon(c[0], c[1], .17, 10), 1.25), n => tone(n, soft(BRONZE_DK)));   // the skirt
    s += stick(P(0, 0, 1.25), P(0, 0, 1.75), .15, BRONZE_DK) + ball(P(0, 0, 1.92), .12, soft(BRONZE_DK), .2);
    s += shape(atZ(polygon(...P(0, 0).slice(0, 2), .32, 12), 2.02), BRONZE_DK, .2) + ball(P(0, 0, 2.06), .1, soft(BRONZE_DK), .2);   // the hat
    s += stick(P(.2, 0, 1.6), P(.3, 0, 1.0), .05, BRONZE_DK) + solid(boxAt(P, .22, .58, -.08, .08), .55, .95, '#3d3a37');           // arm and suitcase
    s += boulder(P(-1.1, .2).slice(0, 2), u, 1.0, .7, .5, '#8f8a80', 13);
    return s;
  });
}

// 溫馨 (two photos, one from 淡江時報): an abstract bronze of two figures embracing, smooth and reddish brown, on a square
// grey stone pedestal at the corner of the lawn, a few low stones round it. About 1.7 m tall with the pedestal.
function warmth() {
  const c = [-153, 187];
  return obj(polygon(c[0], c[1], 1.4, 8), 2, () => {
    let s = solid(ccw(rect(c[0], c[1], .9, .9)), 0, .5, '#b8b4ac', '#c6c2ba');
    for (const [dx, z, r] of [[-.08, .8, .26], [.1, .85, .24], [-.05, 1.15, .24], [.08, 1.25, .22], [0, 1.5, .17]]) s += ball([c[0] + dx, c[1], z], r, soft('#7a4c3c'), .3);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; s += boulder([c[0] + Math.cos(a) * 1.0, c[1] + Math.sin(a) * 1.0], [1, 0], .35, .3, .2, '#7d7973', k + 31); }
    return s;
  });
}

// 美食廣場 (one photo): by the stairs down to the food court, a tall dark stone sign carved 美食廣場 and a bronze boy sitting
// on the ground hugging a book, among plants. The sign about 2 m tall.
function foodCourtSign() {
  const c = [159, -170], f = [-.48, -.88], u = [-f[1], f[0]], P = (a, b, z = 0) => [c[0] + u[0] * a + f[0] * b, c[1] + u[1] * a + f[1] * b, z];
  return obj(polygon(c[0], c[1], 1.6, 8), 2.2, () => {
    let s = solid(boxAt(P, -.25, .25, -.15, .15), 0, 2.0, '#2f2f2f', '#3a3a3a');
    s += shape([P(-.18, .16, .4), P(.18, .16, .4), P(.18, .16, 1.85), P(-.18, .16, 1.85)], '#3a3a3a', .2);
    s += ball(P(.8, .1, .3), .3, soft(BRONZE_DK), .2) + ball(P(.8, .1, .72), .2, soft(BRONZE_DK), .2);   // the boy
    s += ball(P(-.9, -.2, .3), .45, soft('#5f8f45'), .2) + ball(P(1.4, -.3, .3), .4, soft('#5f8f45'), .2);
    return s;
  });
}

LANDMARKS.push(
  { name: '黃河母親', ids: [], build: yellowRiverMother },
  { name: '閱讀的少女', ids: [], build: readingGirl },
  { name: '維新勵學碑', ids: [], build: weixinStele },
  { name: '福園金鷹銅雕', ids: [], build: fuyuanEagle },
  { name: '鳳凰噴水池', ids: [], build: phoenixFountain },
  { name: '景觀噴泉', ids: [], build: waterDancePlaza },
  { name: '牧羊橋', ids: [], build: muyangBridge },
  { name: '旅者', ids: [], build: traveller },
  { name: '溫馨', ids: [], build: warmth },
  { name: '美食廣場', ids: [], build: foodCourtSign },
);

TREE_CLEAR.push([16, -95, 3], [92, -46, 3], [122, -68, 3], [170, 84, 2.5], [9.85, -7.3, 7.5], [155, -119.6, 9], [187, -182, 2], [-153, 187, 2], [159, -170, 2]);   // the sculptures and fountains in the open
