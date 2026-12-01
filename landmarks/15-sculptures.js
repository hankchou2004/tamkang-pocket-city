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

// 福園金鷹銅雕 (one photo; the user: it stands on top of 福園's rockery): a dark bronze eagle landing with its wings spread
// wide, on a white rock set on the top of the rockery behind the pond (OpenStreetMap puts the node on the lawn in front).
function fuyuanEagle() {
  const c = [173.2, 59.6], z = 4.2;   // the top of the rockery's upper tier (fuyuanGarden)
  return obj(polygon(c[0], c[1], 1.2, 8), z + 2, () => {
    let s = loft(atZ(polygon(c[0], c[1], .7, 9), z - .3), atZ(polygon(c[0], c[1], .5, 9), z + .55), n => tone(n, soft('#ecebe6'))) + shape(atZ(polygon(c[0], c[1], .5, 9), z + .55), '#f2f1ec', .3);
    s += ball([c[0], c[1], z + .9], .26, soft(BRONZE_DK), .2) + ball([c[0] + .13, c[1], z + 1.2], .12, soft(BRONZE_DK), .2);
    for (const sg of [1, -1]) s += shape([[c[0], c[1], z + 1.0], [c[0] - .2, c[1] + sg * .8, z + 1.6], [c[0] - .45, c[1] + sg * .9, z + 1.3], [c[0] - .22, c[1] + sg * .28, z + .85]], BRONZE_DK, .2);   // the wings
    return s;
  });
}

// 鳳凰噴水池 (one photo; OSM fountain): a round pool in a white stone rim about 0.5 m high, a ring of clipped hedge round
// it in the lawn. The water (photos found online: 淡江時報 尋訪淡江的故事, an aerial photo by 中央社, viewed only): one
// jet straight up from the middle, about 3.5 m (read against the rim and the hedge), its top opening into a spray that
// falls back round it. Always on here, as the town is built once.
const WATER_JET = 'rgba(226,240,246,0.8)', WATER_SPRAY = 'rgba(222,238,244,0.5)';
function waterJet(p, z0, h, r = .11) {   // a jet of water: a thin column narrowing upward, a small spray at its top
  return loft(atZ(polygon(p[0], p[1], r, 8), z0), atZ(polygon(p[0], p[1], r * .45, 8), z0 + h), WATER_JET) + ball([p[0], p[1], z0 + h], r * 2.4, WATER_SPRAY, .3);
}
function phoenixFountain() {
  const c = [9.85, -7.3], r = 5.25;
  return obj(polygon(c[0], c[1], r + 2, 16), 4, () => {
    let s = loft(atZ(polygon(c[0], c[1], r + .3, 32), 0), atZ(polygon(c[0], c[1], r + .3, 32), .5), n => tone(n, soft('#e6e3dc')));
    s += shape(atZ(polygon(c[0], c[1], r, 32), .38), '#86aeb3', .3);                                                              // the water (a full white cap over it hid it)
    s += loft(atZ(polygon(c[0], c[1], r, 32), .5), atZ(polygon(c[0], c[1], r + .3, 32), .5), '#e6e3dc') + loft(atZ(polygon(c[0], c[1], r, 32), .38), atZ(polygon(c[0], c[1], r, 32), .5), '#d9d6ce');   // the rim's top, a ring; its inner face
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; s += ball([c[0] + Math.cos(a) * (r + 1.3), c[1] + Math.sin(a) * (r + 1.3), .4], .55, soft('#5f8f45'), .2); }
    s += loft(atZ(polygon(c[0], c[1], .2, 10), .38), atZ(polygon(c[0], c[1], .08, 10), 3.6), WATER_JET);                         // the jet
    s += loft(atZ(polygon(c[0], c[1], .12, 12), 3.6), atZ(polygon(c[0], c[1], 1.1, 12), 2.5), WATER_SPRAY, true);                  // its spray opening out and falling
    s += loft(atZ(polygon(c[0], c[1], 1.1, 12), 2.5), atZ(polygon(c[0], c[1], 1.5, 12), .4), WATER_SPRAY, true);
    s += loft(atZ(polygon(c[0], c[1], 1.7, 16), .39), atZ(polygon(c[0], c[1], .5, 16), .7), WATER_SPRAY);                         // the splash where it lands
    return s;
  });
}

// 景觀噴泉 / 水舞廣場 (two photos; the OSM ring): a round, flat dancing-water plaza about 16 m across, grey paving in a
// darker ring with a low rim, steps up to the building beside it. Its water (淡江時報 2000-11-08 文錙藝術中心特別報導: an
// outdoor fountain plaza under the old banyans outside 文錙藝術中心, computer-controlled, fifteen patterns at four times
// a day; the article's photo, viewed only, shows a row of straight jets about 2 m high): drawn mid-show, as the town is
// built once: a ring of jets, tall and short by turns, and a taller one in the middle. Their number and layout are 推定.
function waterDancePlaza() {
  const c = [155, -119.6], r = 8.0;
  return obj(polygon(c[0], c[1], r + .5, 20), 3.6, () => {
    let s = solid(polygon(c[0], c[1], r + .3, 40), 0, .15, '#b9b4ab', '#c7c2b9') + shape(atZ(polygon(c[0], c[1], r - .6, 40), .16), '#a59f95', .3) +
      shape(atZ(polygon(c[0], c[1], r * .55, 32), .17), '#b5afa5', .2);
    s += shape(atZ(polygon(c[0], c[1], r * .62, 32), .175), 'rgba(120,150,160,0.25)', 0);                                       // the paving wet under the jets
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; s += waterJet([c[0] + Math.cos(a) * r * .5, c[1] + Math.sin(a) * r * .5], .17, k % 2 ? 1.5 : 2.3); }
    s += waterJet(c, .17, 3.2, .12);
    return s;
  });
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

// 美食廣場 (a photo and two Street View screenshots the user supplied, 2025, and a photo they marked, 2026-11): the glass
// front of 文錙藝術中心 (the box on 松濤2館's north-east face, 06-songtao.js) stands at the
// top of a wide flight of steps; at its right-hand end, against the next building's wall, a low dark stone block with a
// white plaque carved 美食廣場, a bronze boy sitting on the ground hugging a book beside it, and further right a round
// raised planter with a banyan. The steps run the width of the glass front; their depth is read by eye. Behind the sign
// is the stairwell down to the food court in the basement (a photo the user circled); its size is read by eye (推定).
function foodCourtSign() {
  const R = WZ.R, n = WZ.n, Q = (r, f) => wzP(r, f);                 // along the art centre's front (06-songtao.js): r to the right, f out
  const c = Q(WZ.W + 1.2, WZ.D + .9);                                  // the sign, past the glass box's right end
  const P = (r, f, z = 0) => [c[0] + R[0] * r + n[0] * f, c[1] + R[1] * r + n[1] * f, z];
  const quad = (r0, r1, f0, f1) => ccw([Q(r0, f0), Q(r1, f0), Q(r1, f1), Q(r0, f1)]);
  // the part's outline (what a tap finds) only round the way down and the planter: over the steps it took taps meant
  // for 松濤2館 and 文錙 (the steps are still drawn with it)
  return obj(ccw([P(-1, -5.2), P(7.2, -5.2), P(7.2, 4.2), P(-1, 4.2)].map(p => p.slice(0, 2))), 2.2, () => {
    let s = '';   // the sign block and the boy beside it are left out (the user crossed them out)
    // the way down to the food court in the basement (the user's photo, the spot circled): the open ground right of the glass
    // box goes down, a stairwell between low white walls behind the sign. The map is flat: the flight is dark treads in the ground.
    const well = (r0, r1, f0, f1) => ccw([P(r0, f0), P(r1, f0), P(r1, f1), P(r0, f1)].map(p => p.slice(0, 2)));
    s += shape(atZ(well(-.4, 2.4, -4.5, -.6), .03), '#4a4744', .3);
    for (let k = 0; k < 8; k++) { const f = -.6 - k * .48; s += shape(atZ(well(-.4, 2.4, f - .08, f), .04), k % 2 ? '#3d3a37' : '#5a5652', .1); }
    for (const [r0, r1, f0, f1] of [[-.6, -.4, -4.7, -.6], [2.4, 2.6, -4.7, -.6], [-.6, 2.6, -4.7, -4.5]]) s += solid(well(r0, r1, f0, f1), 0, .95, '#d8d5ce', '#e4e1da');   // the low walls
    s += rail(P(-.5, -.6).slice(0, 2), P(-.5, -4.5).slice(0, 2), .95, 1.05) + rail(P(2.5, -.6).slice(0, 2), P(2.5, -4.5).slice(0, 2), .95, 1.05);
    const pl = P(4.6, 1.6);   // the round planter and its banyan, further right
    s += solid(polygon(pl[0], pl[1], 2.0, 18), 0, .55, '#bdb8ae', '#7f9d58') + stick([pl[0], pl[1], .55], [pl[0], pl[1], 4.5], .35, '#7a6352');
    for (const [dx, dy, r] of [[0, 0, 2.4], [1.4, .8, 1.8], [-1.3, -.6, 1.9]]) s += ball([pl[0] + dx, pl[1] + dy, 5.4], r, soft('#5f8a4c'), .3);
    // the landing before the glass front and the hall's face to its left, then the wide steps down, the whole width
    s += solid(quad(-19, WZ.W, WZ.D, WZ.D + 1.3), 0, .9, '#a8a49c', '#b3afa7') + solid(quad(-19, 0, 0, WZ.D), 0, .9, '#a8a49c', '#b3afa7');
    for (let k = 0; k < 6; k++) s += solid(quad(-18.6, WZ.W, WZ.D + 1.3 + k * .55, WZ.D + 1.85 + k * .55), 0, .75 - k * .13, '#9a968e', '#a8a49c');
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

TREE_CLEAR.push([16, -95, 3], [92, -46, 3], [122, -68, 3],  [9.85, -7.3, 7.5], [155, -119.6, 9], [187, -182, 2], [-153, 187, 2], [174, -171.6, 3], [176, -170, 3.5], [180, -175, 8]);   // the sculptures and fountains in the open
