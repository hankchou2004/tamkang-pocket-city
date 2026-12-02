/* ====================== District 22: 大學城 (off campus) ======================
   The 大學城 neighbourhood past 翰林橋 and 力霸橋 (proto/maplibre.js AREAS): 北新路182巷 and its 3弄, 5弄, 21弄, 41弄.
   Buildings: OpenStreetMap's outlines and storeys (three 16-storey towers, 潤泰綠邑 13, 璽福及第 8, rows of five-storey
   apartments; three without storeys: 推定 3-5). From the Esri World Imagery satellite view (viewed only): each roof's
   colour and the coloured tin sheds on some (tin). The walls facing a lane (OSM footways within 5 m) carry shopfronts,
   split into shops about 5 m wide. Google Street View (eight spots along 182巷 and its 弄, viewed only): the towers'
   salmon tiles, 璽福及第's brick-red walls and its arcade on 182巷, the five-storey blocks' grey-white mosaic, grey,
   green and blue shutters, dark tin and blue awnings; each shop's own sign 推定. Shops: Google Maps searches (2026-12-02: restaurants, drinks and breakfast, convenience stores,
   copy shops, pharmacy, gym), names, addresses and spots only.
   The bridges (淡江時報 2016-03-03, its photo viewed only; OSM ways 280425249 翰林橋, 280425251 力霸橋): short white
   concrete footbridges with white balustrades over the planted ditch between the campus and 大學城, landing on
   北新路182巷5弄 by the shops; beside 翰林橋 a ramp with stainless railings (2016). Their lengths and widths 推定. */
const DXC_BLDGS = [
  { id: "w291873077", lv: 16, roof: "#c2c0ba", tin: false, fronts: [[[243.95, 273.19], [227.05, 285.12], [-0.577, -0.817]]], seed: 637, wall: "#cfa08a" },
  { id: "w291873078", lv: 16, roof: "#c2c0ba", tin: false, fronts: [], seed: 261, wall: "#cfa08a" },
  { id: "w291873299", lv: 16, roof: "#c2c0ba", tin: false, fronts: [[[305.68, 255.02], [284.28, 257.62], [-0.121, -0.993]]], seed: 759, wall: "#cfa08a" },
  { id: "w291875524", lv: 13, roof: "#c2c0ba", tin: false, fronts: [], seed: 367, wall: "#d4b3a0" },
  { id: "w292551409", lv: 3, roof: "#c2c0ba", tin: false, fronts: [], seed: 814, wall: null },
  { id: "w520435339", lv: 5, roof: "#e6e4de", tin: false, fronts: [[[217.69, 209.44], [211.2, 199.5], [0.837, -0.547]], [[211.2, 199.5], [164.64, 232.45], [-0.578, -0.816]], [[164.64, 232.45], [159.78, 236.24], [-0.615, -0.789]]], seed: 707, wall: "#d2cec6" },
  { id: "w520435340", lv: 5, roof: "#9a6a45", tin: true, fronts: [[[175.47, 261.1], [203.41, 240.59], [0.592, 0.806]]], seed: 965, wall: "#d2cec6" },
  { id: "w520435341", lv: 5, roof: "#e6e4de", tin: false, fronts: [[[227.08, 223.32], [218.43, 210.5], [0.829, -0.559]], [[204.08, 239.93], [227.08, 223.32], [0.585, 0.811]]], seed: 861, wall: "#d2cec6" },
  { id: "w520435348", lv: 5, roof: "#c2c0ba", tin: false, fronts: [[[187.61, 301.65], [194.3, 293.09], [0.788, 0.616]]], seed: 757, wall: "#d2cec6" },
  { id: "w520435349", lv: 8, roof: "#c2c0ba", tin: false, fronts: [[[165.02, 317.72], [157.34, 346.05], [-0.965, -0.262]], [[157.18, 350.21], [166.88, 353.36], [-0.309, 0.951]], [[166.88, 353.36], [184.75, 308.35], [0.929, 0.369]]], seed: 667, wall: "#b98572", arcade: 3.0,   // 璽福及第: an arcade along 北新路182巷 (Street View)
    ground: [[[162.46, 308.59], [165.0, 317.66], [167.98, 318.47], [160.27, 346.9], [157.35, 346.1], [157.65, 348.14], [157.3, 349.67], [158.07, 347.29], [165.1, 349.58], [181.89, 307.28], [165.86, 301.29]]] },
  { id: "w983917906", lv: 4, roof: "#e6e4de", tin: false, fronts: [[[158.21, 238.92], [153.72, 237.87], [0.228, -0.974]]], seed: 944, wall: null },
  { id: "r7530081", lv: 5, roof: "#8fa597", tin: true, fronts: [[[290.7, 137.34], [267.29, 153.91], [-0.578, -0.816]], [[267.29, 153.91], [270.14, 158.3], [-0.839, 0.545]], [[270.14, 158.3], [220.54, 193.5], [-0.579, -0.816]], [[220.54, 193.5], [224.94, 198.94], [-0.778, 0.629]], [[229.18, 205.07], [236.38, 215.1], [-0.812, 0.583]], [[236.38, 215.1], [306.89, 163.98], [0.587, 0.81]]], seed: 542, wall: "#d2cec6",
    pass: [[261.32, 164.56], [277.38, 185.37], 3.0],   // 力霸大學城: the walk-through in line with 翰林橋 (Street View); the ground floor in two halves beside it
    ground: [[[303.73, 151.36], [300.58, 153.56], [298.89, 151.05], [304.7, 147.43], [290.7, 137.34], [267.29, 153.91], [270.14, 158.3], [262.54, 163.69], [278.6, 184.49], [306.89, 163.98], [307.46, 156.73]],
             [[220.54, 193.5], [224.94, 198.94], [253.33, 180.39], [256.91, 185.24], [229.18, 205.07], [236.38, 215.1], [276.17, 186.25], [260.1, 165.43]]] }
];
const AREA_SIGNS = ['#a9573f', '#3f6f5a', '#3e5f8a', '#a8873e', '#84505c', '#5b7a3a', '#c9c3b5', '#2f2f31'];
const AREA_SHUTTERS = ['#8e9396', '#6f8a66', '#5b7598', '#8e9396', '#a3a6a2'];   // the shutters: grey, green, blue (Street View)
const AREA_AWNINGS = ['#5d6266', '#4f6f98', '#9aa3a6', '#5d6266', '#a35a46'];   // the awnings: dark tin, blue, light grey, red
const AREA_WALLS = ['#d9cfc0', '#c9b9a5', '#e3ddd2', '#b9a48f', '#d5d2cb', '#c7b08f'];
// a building off campus: a ground floor of shops along the walls facing a lane, homes above, the roof seen from above
function streetBuilding(d) {
  const b = findBuilding(d.id); if (!b) return null;
  const ring = ccw(b.ring), G = 3.4, F = 3.0, h = G + (d.lv - 1) * F, tall = d.lv >= 8;
  const wall = d.wall || AREA_WALLS[d.seed % AREA_WALLS.length];
  return obj(ring, h + 3, () => {
    let s = (d.ground || [ring]).map(r => block(ccw(r), 0, G, { facade: 'plain', wall: d.base || '#cfcac0', top: '#bdb8ae', shop: 'none' }).draw()).join('');
    s += block(ring, G, h, { facade: 'apartment', wall, top: d.roof, shop: 'none', floor: F, bay: tall ? 2.6 : 2.2, glass: ['#55626a', '#5f6b72'], frame: '#8a8d8c' }).draw();
    let k = d.seed;
    for (const [a, q, n] of d.fronts) {                                                              // the shops along each lane front
      const L = Math.hypot(q[0] - a[0], q[1] - a[1]), t = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], ar = d.arcade || 0;
      if (ar) {                                                                                      // an arcade: the shops set back, columns on the old line
        const Q = (sv, o, z) => [a[0] + t[0] * sv + n[0] * o, a[1] + t[1] * sv + n[1] * o, z];
        s += shape([Q(0, 0, G - .02), Q(L, 0, G - .02), Q(L, -ar, G - .02), Q(0, -ar, G - .02)], '#d9d4ca', .2);
        const cn = Math.max(1, Math.round(L / 4.2));
        for (let c = 0; c <= cn; c++) { const sv = Math.min(L - .3, Math.max(.3, L * c / cn)); s += solid(ccw([Q(sv - .28, -.02), Q(sv + .28, -.02), Q(sv + .28, -.58), Q(sv - .28, -.58)].map(p => p.slice(0, 2))), 0, G, '#a8705e', '#a8705e'); }
      }
      let runs = [[0, L]];                                                                           // leave the walk-through's mouths clear
      if (d.pass) for (const m of d.pass.slice(0, 2)) {
        const sv = (m[0] - a[0]) * t[0] + (m[1] - a[1]) * t[1], off = Math.abs((m[0] - a[0]) * n[0] + (m[1] - a[1]) * n[1]), hw = d.pass[2] / 2 + .4;
        if (off < 1 && sv > -hw && sv < L + hw) runs = runs.flatMap(([r0, r1]) => [[r0, Math.min(r1, sv - hw)], [Math.max(r0, sv + hw), r1]]).filter(([r0, r1]) => r1 - r0 > 2.5);
      }
      for (const [r0, r1] of runs) { const cnt = Math.max(1, Math.round((r1 - r0) / 5)), w = (r1 - r0) / cnt;
      for (let i = 0; i < cnt; i++, k++) {
        const P = (sv, o, z) => [a[0] + t[0] * (r0 + i * w + sv) + n[0] * (o - ar), a[1] + t[1] * (r0 + i * w + sv) + n[1] * (o - ar), z];
        const open = k % 3 !== 0, sign = AREA_SIGNS[k % AREA_SIGNS.length];
        const shut = AREA_SHUTTERS[k % AREA_SHUTTERS.length];
        s += shape([P(.3, .03, 0), P(w - .3, .03, 0), P(w - .3, .03, 2.7), P(.3, .03, 2.7)], open ? '#4b4f52' : shut, .2);
        if (open) s += shape([P(.6, .04, .3), P(w - .6, .04, .3), P(w - .6, .04, 2.5), P(.6, .04, 2.5)], 'rgba(255,226,170,0.55)', .1);
        else for (let z = .25; z < 2.7; z += .28) s += shape([P(.3, .04, z), P(w - .3, .04, z), P(w - .3, .04, z + .05), P(.3, .04, z + .05)], mix(shut, '#3e4245', .25), 0);
        s += shape([P(.1, .05, 2.75), P(w - .1, .05, 2.75), P(w - .1, .05, 3.35), P(.1, .05, 3.35)], sign, .15);
        if (k % 2 && !ar) s += shape([P(0, 0, 3.4), P(w, 0, 3.4), P(w, 1.5, 2.9), P(0, 1.5, 2.9)], AREA_AWNINGS[(k >> 1) % AREA_AWNINGS.length], .25);
      } }
    }
    if (d.pass) {                                                                                  // the walk-through: open from end to end
      const [m1, m2, pw] = d.pass, L = Math.hypot(m2[0] - m1[0], m2[1] - m1[1]), u = [(m2[0] - m1[0]) / L, (m2[1] - m1[1]) / L], v = [-u[1], u[0]];
      const P = (sv, o, z) => [m1[0] + u[0] * sv + v[0] * o, m1[1] + u[1] * sv + v[1] * o, z];
      s += shape([P(-1, -pw / 2, .03), P(L + 1, -pw / 2, .03), P(L + 1, pw / 2, .03), P(-1, pw / 2, .03)], '#b9b2a6', .2);          // the tiled floor
      s += shape([P(-.3, -pw / 2, G - .02), P(L + .3, -pw / 2, G - .02), P(L + .3, pw / 2, G - .02), P(-.3, pw / 2, G - .02)], '#d9d4ca', .2);   // the ceiling
      for (let sv = 3; sv < L - 1; sv += 5) s += shape([P(sv - .4, -.12, G - .05), P(sv + .4, -.12, G - .05), P(sv + .4, .12, G - .05), P(sv - .4, .12, G - .05)], 'rgba(255,226,170,0.8)', 0);   // its lamps
      s += shape([P(L * .45, pw / 2 - .02, .9), P(L * .45 + 2.4, pw / 2 - .02, .9), P(L * .45 + 2.4, pw / 2 - .02, 2.1), P(L * .45, pw / 2 - .02, 2.1)], '#4f5458', .2);   // the wall of letterboxes
      for (const [m, sg] of [[0, 1], [L, -1]]) s += shape([P(m, -pw / 2 - .3, G - .7), P(m, pw / 2 + .3, G - .7), P(m, pw / 2 + .3, G - .1), P(m, -pw / 2 - .3, G - .1)].map(p => [p[0] - u[0] * sg * .06, p[1] - u[1] * sg * .06, p[2]]), '#a9573f', .15);   // the 強運 sign over each mouth
    }
    if (d.tin) s += solid(ccw(toward(avg(ring), ring, .8)), h, h + 2.3, mix(d.roof, '#d9d6cf', .35), d.roof);   // a coloured tin shed on the roof
    else if (tall) s += solid(ccw(toward(avg(ring), ring, .3)), h, h + 3, wall, '#bdb8ae');                 // the lift and stair house
    return s;
  });
}
// a short footbridge over the ditch, from a to b, w wide; ramp: a ramp alongside on its left (-1) or right (+1), 0 none
function footBridge(a, b, w, ramp) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  const P = (s, t, z = 0) => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t, z];
  const box = (s0, s1, t0, t1) => ccw([P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)].map(p => p.slice(0, 2)));
  const WHITE = '#f1efe8', Z = .35;
  const fp = box(-1, L + 1, ramp < 0 ? -w / 2 - 2.4 : -w / 2 - 1, ramp > 0 ? w / 2 + 2.4 : w / 2 + 1);
  return obj(fp, 1.6, () => {
    let s = solid(box(0, L, -w / 2, w / 2), 0, Z, '#d9d6ce', '#e4e1da');                                // the white concrete deck
    for (const t of [-w / 2 + .12, w / 2 - .12]) s += rail(P(0, t), P(L, t), Z, Z + 1.05, WHITE) + solid(box(0, L, t - .1, t + .1), Z, Z + .25, WHITE, WHITE);
    if (ramp) { const t0 = ramp * (w / 2 + .3), t1 = ramp * (w / 2 + 1.9), RL = '#c9ccce';            // the ramp beside it, with stainless railings
      s += shape([P(0, t0, 0), P(L, t0, Z), P(L, t1, Z), P(0, t1, 0)], '#c4c1ba', .2);
      for (const t of [t0, t1]) { s += stick(P(0, t, .9), P(L, t, Z + .9), .035, RL);
        for (let k = 0; k <= 6; k++) { const sv = L * k / 6, z = Z * k / 6; s += stick(P(sv, t, z), P(sv, t, z + .9), .03, RL); } } }
    return s;
  });
}
// the shophouses OpenStreetMap leaves out (the satellite view shows the blocks built up along every lane): laid along the
// lanes, grown back to meet their neighbours, roofs and tin sheds from above; drawn like 水源街's (shophouse()). 推定.
const DXC_UNITS = [
  { ring: [[179.81, 281.11], [183.47, 283.97], [190.78, 278.26], [188.01, 274.71]], front: [0.788, -0.615], fa: [190.77, 278.26], fb: [188.0, 274.71], lv: 4, tile: 3, shop: 0, tag: "北新路182巷41弄", roof: "#9a6a45", tin: true },
  { ring: [[176.22, 278.3], [179.81, 281.11], [188.01, 274.71], [185.23, 271.16]], front: [0.788, -0.615], fa: [188.0, 274.71], fb: [185.23, 271.16], lv: 5, tile: 3, shop: 0, tag: "北新路182巷41弄", roof: "#a35a46", tin: true },
  { ring: [[172.74, 275.57], [176.16, 278.25], [185.24, 271.16], [182.65, 267.84]], front: [0.788, -0.615], fa: [185.23, 271.16], fb: [182.65, 267.85], lv: 3, tile: 5, shop: 3, tag: "北新路182巷41弄", roof: "#9a6a45", tin: true },
  { ring: [[168.69, 272.4], [172.49, 275.37], [182.65, 267.85], [179.26, 263.52]], front: [0.788, -0.615], fa: [182.65, 267.85], fb: [179.26, 263.52], lv: 3, tile: 4, shop: 5, tag: "北新路182巷41弄", roof: "#a35a46", tin: true },
  { ring: [[165.4, 269.82], [168.29, 272.09], [179.27, 263.52], [177.08, 260.71]], front: [0.788, -0.615], fa: [179.26, 263.52], fb: [177.08, 260.72], lv: 4, tile: 2, shop: 6, tag: "北新路182巷41弄", roof: "#a35a46", tin: true },
  { ring: [[204.97, 271.74], [207.56, 275.07], [216.03, 268.46], [213.16, 265.35]], front: [-0.788, 0.615], fa: [207.56, 275.06], fb: [204.97, 271.75], lv: 5, tile: 2, shop: 5, tag: "北新路182巷41弄", roof: "#c2c0ba", tin: false },
  { ring: [[202.2, 268.19], [204.98, 271.75], [213.11, 265.3], [211.35, 261.04]], front: [-0.788, 0.615], fa: [204.97, 271.75], fb: [202.2, 268.2], lv: 5, tile: 1, shop: 5, tag: "北新路182巷41弄", roof: "#e6e4de", tin: false },
  { ring: [[199.11, 264.27], [202.2, 268.2], [211.28, 260.6], [206.24, 258.71]], front: [-0.788, 0.615], fa: [202.2, 268.2], fb: [199.12, 264.26], lv: 5, tile: 2, shop: 4, tag: "北新路182巷41弄", roof: "#9a6a45", tin: true },
  { ring: [[199.11, 264.27], [206.24, 258.71], [203.14, 254.78], [196.04, 260.32]], front: [-0.788, 0.615], fa: [199.12, 264.26], fb: [196.05, 260.32], lv: 4, tile: 4, shop: 0, tag: "北新路182巷41弄", roof: "#e6e4de", tin: false },
  { ring: [[222.96, 310.05], [225.96, 306.67], [212.46, 294.75], [209.48, 298.14]], front: [-0.749, -0.662], fa: [209.49, 298.13], fb: [212.47, 294.76], lv: 4, tile: 0, shop: 0, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[229.27, 303.59], [233.39, 299.91], [221.36, 286.51], [217.25, 290.19]], front: [-0.668, -0.744], fa: [217.26, 290.19], fb: [221.36, 286.52], lv: 4, tile: 0, shop: 1, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[256.63, 263.79], [263.85, 274.51], [268.32, 271.98], [261.21, 260.71]], front: [-0.559, -0.829], fa: [256.64, 263.79], fb: [261.2, 260.72], lv: 4, tile: 1, shop: 0, tag: "北新路182巷", roof: "#9a6a45", tin: true },
  { ring: [[315.95, 252.83], [309.26, 253.81], [311.88, 271.62], [318.55, 270.65]], front: [-0.145, -0.989], fa: [309.27, 253.81], fb: [316.2, 252.8], lv: 4, tile: 5, shop: 4, tag: "北新路182巷", roof: "#8d8c88", tin: false },
  { ring: [[318.8, 270.6], [324.76, 269.73], [322.14, 251.92], [316.19, 252.8]], front: [-0.145, -0.989], fa: [316.2, 252.8], fb: [322.14, 251.93], lv: 4, tile: 2, shop: 0, tag: "北新路182巷", roof: "#8d8c88", tin: false },
  { ring: [[328.28, 269.24], [328.87, 268.43], [332.59, 265.14], [331.8, 251.03], [327.29, 251.28]], front: [-0.055, -0.998], fa: [327.3, 251.28], fb: [331.8, 251.04], lv: 3, tile: 3, shop: 6, tag: "北新路182巷", roof: "#9a6a45", tin: true },
  { ring: [[331.8, 251.04], [332.29, 260.01], [332.69, 265.11], [337.52, 263.81], [336.8, 250.76]], front: [-0.055, -0.998], fa: [331.8, 251.04], fb: [336.79, 250.76], lv: 4, tile: 1, shop: 4, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[338.44, 263.56], [343.93, 262.07], [347.51, 252.71], [342.35, 250.74], [338.63, 260.44]], front: [0.358, -0.934], fa: [342.36, 250.75], fb: [347.5, 252.72], lv: 3, tile: 5, shop: 6, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[212.67, 258.87], [220.14, 267.19], [223.27, 264.38], [216.01, 256.29]], front: [0.668, 0.744], fa: [220.14, 267.18], fb: [223.26, 264.38], lv: 3, tile: 2, shop: 6, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[216.38, 255.97], [223.35, 264.31], [226.58, 261.61], [219.77, 253.45]], front: [0.641, 0.768], fa: [223.35, 264.3], fb: [226.57, 261.61], lv: 4, tile: 4, shop: 5, tag: "北新路182巷", roof: "#8d8c88", tin: false },
  { ring: [[223.17, 251.42], [227.34, 261.15], [232.4, 258.98], [227.71, 248.84], [225.35, 249.59]], front: [0.394, 0.919], fa: [227.35, 261.14], fb: [232.4, 258.98], lv: 3, tile: 3, shop: 6, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[227.96, 248.64], [232.39, 258.99], [236.27, 257.33], [231.63, 246.5]], front: [0.394, 0.919], fa: [232.4, 258.98], fb: [236.26, 257.32], lv: 4, tile: 1, shop: 2, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[232.07, 246.39], [236.26, 257.32], [241.79, 254.97], [236.99, 243.76]], front: [0.394, 0.919], fa: [236.26, 257.32], fb: [241.78, 254.96], lv: 4, tile: 4, shop: 6, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[238.05, 243.09], [244.96, 253.34], [248.71, 250.83], [241.78, 240.54]], front: [0.559, 0.829], fa: [244.97, 253.33], fb: [248.7, 250.82], lv: 5, tile: 3, shop: 4, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[253.35, 237.01], [259.97, 245.41], [261.4, 245.07], [258.17, 231.24], [252.57, 233.69]], front: [0.228, 0.974], fa: [254.88, 243.52], fb: [260.72, 242.15], lv: 5, tile: 1, shop: 0, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[259.81, 230.42], [261.62, 245.04], [265.79, 244.53], [263.85, 228.83]], front: [0.123, 0.992], fa: [261.63, 245.04], fb: [265.79, 244.52], lv: 4, tile: 0, shop: 1, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[264.29, 228.71], [265.79, 244.52], [271.75, 243.79], [269.51, 226.68]], front: [0.123, 0.992], fa: [265.79, 244.52], fb: [271.75, 243.79], lv: 4, tile: 5, shop: 2, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[269.61, 226.63], [271.74, 243.79], [277.21, 243.12], [275.0, 225.25], [271.4, 225.69]], front: [0.123, 0.992], fa: [271.75, 243.79], fb: [277.21, 243.11], lv: 4, tile: 4, shop: 6, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[281.29, 242.53], [285.46, 241.93], [282.86, 224.1], [278.7, 224.71]], front: [0.144, 0.99], fa: [281.3, 242.53], fb: [285.45, 241.93], lv: 5, tile: 4, shop: 0, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[283.05, 224.07], [285.45, 241.93], [290.4, 241.21], [287.6, 223.41]], front: [0.144, 0.99], fa: [285.45, 241.93], fb: [290.4, 241.21], lv: 3, tile: 1, shop: 2, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[290.39, 241.21], [294.57, 240.6], [291.97, 222.77], [287.8, 223.39]], front: [0.144, 0.99], fa: [290.4, 241.21], fb: [294.56, 240.6], lv: 4, tile: 1, shop: 1, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[292.28, 222.72], [294.56, 240.6], [300.0, 239.82], [297.66, 223.66], [296.18, 222.16]], front: [0.144, 0.99], fa: [294.56, 240.6], fb: [300.0, 239.81], lv: 4, tile: 4, shop: 1, tag: "北新路182巷", roof: "#c2c0ba", tin: false },
  { ring: [[297.79, 223.8], [300.0, 239.81], [305.94, 238.94], [304.05, 227.73]], front: [0.144, 0.99], fa: [300.0, 239.81], fb: [305.94, 238.94], lv: 5, tile: 3, shop: 5, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[304.31, 227.78], [305.93, 238.95], [310.89, 238.23], [309.51, 228.73]], front: [0.144, 0.99], fa: [305.94, 238.94], fb: [310.88, 238.22], lv: 5, tile: 5, shop: 1, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[309.58, 229.31], [310.88, 238.22], [317.82, 237.22], [316.11, 226.48]], front: [0.144, 0.99], fa: [310.88, 238.22], fb: [317.81, 237.21], lv: 5, tile: 5, shop: 2, tag: "北新路182巷", roof: "#e6e4de", tin: false },
  { ring: [[329.97, 226.11], [330.52, 235.89], [337.52, 235.51], [337.01, 226.26]], front: [0.055, 0.998], fa: [330.52, 235.89], fb: [337.51, 235.5], lv: 4, tile: 2, shop: 3, tag: "北新路182巷", roof: "#8d8c88", tin: false },
  { ring: [[209.22, 259.83], [211.28, 260.6], [213.4, 257.94], [207.17, 248.8], [203.44, 251.34]], front: [-0.563, -0.826], fa: [203.45, 251.34], fb: [207.17, 248.81], lv: 5, tile: 1, shop: 1, tag: "北新路182巷21弄", roof: "#c2c0ba", tin: false },
  { ring: [[207.17, 248.81], [213.48, 257.84], [217.19, 254.98], [211.3, 245.99]], front: [-0.563, -0.826], fa: [207.17, 248.81], fb: [211.3, 245.99], lv: 4, tile: 3, shop: 0, tag: "北新路182巷21弄", roof: "#c2c0ba", tin: false },
  { ring: [[214.78, 243.62], [211.29, 245.99], [217.35, 254.88], [220.99, 252.73]], front: [-0.563, -0.826], fa: [211.3, 245.99], fb: [214.77, 243.62], lv: 4, tile: 5, shop: 3, tag: "北新路182巷21弄", roof: "#c2c0ba", tin: false },
  { ring: [[214.77, 243.62], [221.26, 252.57], [225.34, 249.59], [219.32, 240.53]], front: [-0.563, -0.826], fa: [214.77, 243.62], fb: [219.32, 240.53], lv: 4, tile: 4, shop: 3, tag: "北新路182巷21弄", roof: "#c2c0ba", tin: false },
  { ring: [[225.46, 249.55], [227.71, 248.84], [229.89, 247.15], [223.45, 237.7], [219.31, 240.53]], front: [-0.563, -0.826], fa: [219.32, 240.53], fb: [223.45, 237.71], lv: 4, tile: 2, shop: 0, tag: "北新路182巷21弄", roof: "#9a6a45", tin: true },
  { ring: [[223.45, 237.71], [230.28, 246.85], [232.07, 246.39], [235.52, 244.09], [233.93, 241.75], [234.3, 241.2], [229.23, 233.77]], front: [-0.563, -0.826], fa: [223.45, 237.71], fb: [229.23, 233.77], lv: 4, tile: 3, shop: 6, tag: "北新路182巷21弄", roof: "#9a6a45", tin: true },
  { ring: [[236.15, 243.95], [237.41, 243.66], [239.92, 241.44], [232.95, 231.22], [229.22, 233.77]], front: [-0.563, -0.826], fa: [229.23, 233.77], fb: [232.95, 231.23], lv: 4, tile: 2, shop: 4, tag: "北新路182巷21弄", roof: "#c2c0ba", tin: false },
  { ring: [[293.4, 187.35], [298.03, 192.94], [306.22, 189.21], [303.31, 182.83]], front: [0.91, -0.415], fa: [303.31, 182.84], fb: [306.22, 189.21], lv: 3, tile: 3, shop: 3, tag: "北新路182巷3弄", roof: "#c2c0ba", tin: false },
  { ring: [[297.38, 193.23], [297.88, 198.38], [308.29, 193.75], [306.22, 189.2]], front: [0.91, -0.415], fa: [306.22, 189.21], fb: [308.29, 193.75], lv: 4, tile: 5, shop: 1, tag: "北新路182巷3弄", roof: "#e6e4de", tin: false },
  { ring: [[296.51, 204.09], [310.17, 197.86], [308.3, 193.74], [297.85, 198.5]], front: [0.91, -0.415], fa: [308.29, 193.75], fb: [310.16, 197.85], lv: 5, tile: 0, shop: 6, tag: "北新路182巷3弄", roof: "#e6e4de", tin: false },
  { ring: [[293.87, 209.35], [294.18, 211.26], [312.03, 208.82], [311.08, 202.89], [295.86, 205.35]], front: [0.987, -0.16], fa: [311.07, 202.89], fb: [312.03, 208.82], lv: 4, tile: 4, shop: 6, tag: "北新路182巷3弄", roof: "#c2c0ba", tin: false },
  { ring: [[294.27, 211.69], [294.93, 215.85], [312.71, 212.96], [312.03, 208.81]], front: [0.987, -0.16], fa: [312.03, 208.82], fb: [312.7, 212.96], lv: 3, tile: 3, shop: 3, tag: "北新路182巷3弄", roof: "#e6e4de", tin: false },
  { ring: [[295.04, 216.54], [296.26, 222.21], [313.82, 219.87], [312.7, 212.96]], front: [0.987, -0.16], fa: [312.7, 212.96], fb: [313.82, 219.87], lv: 4, tile: 5, shop: 6, tag: "北新路182巷3弄", roof: "#c2c0ba", tin: false },
  { ring: [[296.68, 222.64], [302.54, 226.78], [314.63, 224.81], [313.82, 219.86]], front: [0.987, -0.16], fa: [313.82, 219.87], fb: [314.62, 224.81], lv: 3, tile: 4, shop: 0, tag: "北新路182巷3弄", roof: "#8d8c88", tin: false },
  { ring: [[327.03, 206.49], [337.29, 204.82], [335.58, 202.82], [335.07, 199.74], [326.17, 201.17]], front: [-0.987, 0.16], fa: [326.18, 201.18], fb: [327.06, 206.61], lv: 3, tile: 4, shop: 2, tag: "北新路182巷3弄", roof: "#c2c0ba", tin: false },
  { ring: [[337.38, 204.93], [327.05, 206.6], [327.85, 211.55], [340.85, 209.44]], front: [-0.987, 0.16], fa: [327.06, 206.61], fb: [327.86, 211.54], lv: 5, tile: 4, shop: 3, tag: "北新路182巷3弄", roof: "#c2c0ba", tin: false },
  { ring: [[327.86, 211.54], [328.98, 218.45], [341.74, 216.38], [340.92, 209.93]], front: [-0.987, 0.16], fa: [327.86, 211.54], fb: [328.99, 218.45], lv: 3, tile: 1, shop: 5, tag: "北新路182巷3弄", roof: "#c2c0ba", tin: false },
  { ring: [[328.98, 218.45], [330.11, 225.37], [340.04, 223.76], [341.74, 216.38]], front: [-0.987, 0.16], fa: [328.99, 218.45], fb: [330.11, 225.36], lv: 3, tile: 5, shop: 6, tag: "北新路182巷3弄", roof: "#e6e4de", tin: false },
  { ring: [[248.37, 220.31], [244.95, 222.78], [252.78, 233.58], [256.6, 231.66]], front: [-0.587, -0.81], fa: [244.96, 222.77], fb: [248.36, 220.31], lv: 4, tile: 0, shop: 3, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[248.36, 220.31], [256.77, 231.57], [261.28, 229.59], [252.42, 217.36]], front: [-0.587, -0.81], fa: [248.36, 220.31], fb: [252.41, 217.37], lv: 4, tile: 5, shop: 5, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[252.41, 217.37], [261.48, 229.47], [266.78, 227.41], [257.27, 213.85]], front: [-0.587, -0.81], fa: [252.41, 217.37], fb: [257.27, 213.85], lv: 3, tile: 1, shop: 1, tag: "北新路182巷5弄", roof: "#e6e4de", tin: false },
  { ring: [[261.21, 210.99], [257.26, 213.86], [267.03, 227.34], [271.74, 225.52]], front: [-0.587, -0.81], fa: [257.27, 213.85], fb: [261.32, 210.92], lv: 3, tile: 1, shop: 1, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[271.86, 225.48], [275.53, 222.86], [264.96, 208.27], [261.31, 210.92]], front: [-0.587, -0.81], fa: [261.32, 210.92], fb: [264.96, 208.28], lv: 5, tile: 5, shop: 0, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[264.96, 208.28], [275.84, 222.65], [280.09, 219.57], [269.82, 204.76]], front: [-0.587, -0.81], fa: [264.96, 208.28], fb: [269.82, 204.76], lv: 4, tile: 4, shop: 1, tag: "北新路182巷5弄", roof: "#9a6a45", tin: true },
  { ring: [[280.38, 219.34], [284.03, 216.7], [273.46, 202.11], [269.81, 204.76]], front: [-0.587, -0.81], fa: [269.82, 204.76], fb: [273.46, 202.12], lv: 5, tile: 5, shop: 4, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[283.99, 194.51], [279.12, 198.02], [289.7, 212.61], [293.97, 209.03]], front: [-0.587, -0.81], fa: [279.13, 198.02], fb: [283.99, 194.5], lv: 5, tile: 1, shop: 6, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[287.39, 192.02], [283.98, 194.5], [294.19, 208.59], [296.35, 204.4]], front: [-0.587, -0.81], fa: [283.99, 194.5], fb: [287.39, 192.03], lv: 4, tile: 5, shop: 4, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false },
  { ring: [[290.81, 189.56], [287.39, 192.04], [296.35, 204.4], [297.7, 199.08]], front: [-0.587, -0.81], fa: [287.39, 192.03], fb: [290.8, 189.57], lv: 5, tile: 5, shop: 6, tag: "北新路182巷5弄", roof: "#c2c0ba", tin: false }
];
// the ditch between the campus and 大學城 (OSM waterway 280425253), widened to fill the ground between the walks on its
// two sides (up to 7 m): planted banks and a narrow strip of water down the middle. Street View shows it thick with
// shrubs and trees; its width and the water 推定.
const DITCH_BANK = [[[127.54,238.07],[130.66,244.33],[140.87,239.27],[142.0,235.1],[146.33,236.02],[147.19,233.14],[151.35,234.04],[162.28,228.51],[210.04,193.14],[230.45,179.0],[255.01,163.01],[262.57,156.73],[272.9,139.71],[284.66,111.07],[287.89,93.09],[288.9,74.38],[281.38,36.12],[277.09,-27.83],[270.11,-27.36],[274.41,36.84],[281.88,74.44],[280.92,92.48],[277.92,109.11],[266.75,136.34],[257.13,152.25],[250.75,157.46],[226.59,173.17],[206.01,187.42],[158.36,222.7]]];
const DITCH_WATER = [[[129.24,239.9],[130.22,241.87],[140.78,236.63],[141.17,235.03],[141.7,234.47],[144.38,234.84],[146.11,233.98],[146.86,232.53],[148.68,232.69],[160.78,226.64],[208.64,191.19],[229.12,177.01],[253.4,161.22],[260.67,155.27],[270.88,138.4],[282.36,110.4],[285.5,92.96],[286.5,74.26],[278.99,36.44],[274.74,-26.97],[272.55,-26.82],[276.8,36.67],[284.29,74.3],[283.31,92.76],[280.24,109.79],[268.91,137.4],[258.96,153.86],[252.16,159.4],[227.9,175.18],[207.37,189.4],[159.62,224.76]]];
function ditch() {
  return DITCH_BANK.map((r, i) => obj(ccw(r), .2, () => shape(r.map(p => [p[0], p[1], .02]), '#66775b', .2)
    + (DITCH_WATER[i] ? shape(DITCH_WATER[i].map(p => [p[0], p[1], .05]), '#7f9ea3', .2) : '')));
}
LANDMARKS.push(
  { name: '大學城店屋', ids: [], build: () => DXC_UNITS.map(shophouse), unlisted: true },
  { name: '大學城建築', ids: DXC_BLDGS.map(d => d.id), build: () => DXC_BLDGS.map(streetBuilding), unlisted: true },
  { name: '翰林橋', ids: [], build: () => footBridge([251.0, 151.2], [259.8, 162.6], 3.2, -1) },
  { name: '力霸橋', ids: [], build: () => footBridge([208.2, 184.0], [214.4, 193.0], 3.0, 0) },
  { name: '大學城水溝', ids: [], build: ditch, unlisted: true },
);
TREE_CLEAR.push([255.4, 156.9, 4], [211.3, 188.5, 3.5]);
for (const d of DXC_BLDGS) if (d.ground) WALK_SOLID[d.id] = d.ground;   // 步行: through 力霸大學城's walk-through

// 大學城's shops for the place list (Google Maps, 2026-12-02; OpenStreetMap's are not used here)
AREA_SHOP_LIST.push(...[
  { name: "沐光MouMoon", at: [243.1, 244.5], addr: "北新路182巷21號B1", kind: "restaurant" },
  { name: "自助餐（北新路182巷5弄1號）", at: [246.4, 230.6], addr: "北新路182巷5弄1號", kind: "restaurant" },
  { name: "刁四麻辣燙 淡大店", at: [259.8, 190.6], addr: "北新路182巷5弄32號", kind: "restaurant" },
  { name: "4F小飯館", at: [264.0, 277.8], addr: "北新路182巷32號2F", kind: "restaurant" },
  { name: "絕味良食 淡大店", at: [260.2, 166.3], addr: "北新路182巷5弄25號1樓", kind: "restaurant" },
  { name: "拾汣茶屋 淡水北新店", at: [262.4, 189.8], addr: "北新路182巷5弄28號", kind: "cafe" },
  { name: "樹下餐酒", at: [284.9, 287.3], addr: "北新路182巷20號", kind: "restaurant" },
  { name: "廚匠食堂", at: [178.7, 283.5], addr: "北新路182巷41弄12號", kind: "restaurant" },
  { name: "呷飯總部", at: [290.7, 166.2], addr: "北新路182巷5弄10號", kind: "restaurant" },
  { name: "沐川丼飯", at: [222.8, 214.1], addr: "北新路182巷21弄3-1號", kind: "restaurant" },
  { name: "淡水 雞排郎", at: [193.6, 285.6], addr: "北新路182巷41弄2號", kind: "restaurant" },
  { name: "黑市shabu 北新店", at: [305.0, 257.4], addr: "北新路182巷16號2樓之1", kind: "restaurant" },
  { name: "清水誠食堂", at: [229.0, 203.6], addr: "北新路182巷21弄3-1號", kind: "restaurant" },
  { name: "向日葵陽光餐坊", at: [164.0, 346.7], addr: "北新路182巷65號", kind: "restaurant" },
  { name: "享魚 酸菜魚專賣店 淡大店", at: [218.5, 221.9], addr: "北新路182巷21弄3號之一", kind: "restaurant" },
  { name: "曦淡福利叔早餐店", at: [268.2, 186.4], addr: "北新路182巷5弄26號1樓", kind: "restaurant" },
  { name: "吃呼義料", at: [174.5, 259.6], addr: "北新路182巷21弄13號1樓", kind: "restaurant" },
  { name: "蕨享日常飯麵館", at: [173.4, 259.7], addr: "北新路182巷41弄16號", kind: "restaurant" },
  { name: "七號腸粉鮮茶", at: [281.2, 144.7], addr: "北新路182巷5弄7號", kind: "restaurant" },
  { name: "龍來湯包", at: [325.8, 223.0], addr: "北新路182巷3弄2號1樓", kind: "restaurant" },
  { name: "太祖魯味", at: [303.9, 237.0], addr: "北新路182巷9號", kind: "restaurant" },
  { name: "Eat窩", at: [183.8, 253.6], addr: "北新路182巷21弄11號", kind: "restaurant" },
  { name: "39咖哩飯", at: [199.1, 267.8], addr: "北新路182巷39號", kind: "restaurant" },
  { name: "淡水盒 x 活力餐廚", at: [230.3, 264.7], addr: "北新路182巷31號", kind: "restaurant" },
  { name: "早安你好", at: [196.3, 269.9], addr: "北新路182巷21弄22號", kind: "restaurant" },
  { name: "戰鬥雞雞幫 北新店", at: [336.3, 251.0], addr: "北新路182巷16之3號", kind: "restaurant" },
  { name: "陳胖子", at: [174.5, 280.3], addr: "北新路182巷41弄14號", kind: "restaurant" },
  { name: "北新路鍋燒麵鹹水雞", at: [187.5, 290.2], addr: "北新路182巷41弄4號1樓", kind: "restaurant" },
  { name: "補蛋計畫", at: [256.7, 213.7], addr: "北新路182巷3弄28號", kind: "restaurant" },
  { name: "波奇來一下 Take A Poke", at: [299.1, 168.3], addr: "北新路182巷5弄8號", kind: "restaurant" },
  { name: "白詰草菜食 淡大店", at: [216.6, 202.6], addr: "北新路182巷5弄43號", kind: "restaurant" },
  { name: "翊芳小館", at: [185.6, 288.8], addr: "北新路182巷41弄6號", kind: "restaurant" },
  { name: "精品雞排 北新店", at: [318.6, 238.8], addr: "北新路182巷7號", kind: "restaurant" },
  { name: "金荷也廚膳工坊", at: [327.9, 214.6], addr: "北新路182巷3弄7號", kind: "restaurant" },
  { name: "喝一杯 one shot", at: [195.2, 289.8], addr: "北新路182巷41弄2號", kind: "cafe" },
  { name: "合心源早午餐", at: [300.2, 166.2], addr: "北新路182巷5弄6號", kind: "restaurant" },
  { name: "尋早餐吧", at: [223.6, 237.2], addr: "北新路182巷21弄12號", kind: "restaurant" },
  { name: "麥德多", at: [249.3, 234.0], addr: "北新路182巷21弄1號", kind: "restaurant" },
  { name: "牛奶皇后 淡水店", at: [199.4, 236.1], addr: "北新路182巷21弄5號", kind: "cafe" },
  { name: "佳佳早餐店", at: [290.2, 173.9], addr: "北新路182巷5弄14號", kind: "restaurant" },
  { name: "噴火龍 house", at: [284.1, 198.5], addr: "北新路182巷3弄16號", kind: "restaurant" },
  { name: "全家便利商店 淡水學城店", at: [242.1, 222.9], addr: "北新路182巷21弄1-1號", kind: "convenience" },
  { name: "全家 北淡店", at: [240.6, 278.3], addr: "北新路182巷34號", kind: "convenience" },
  { name: "7-ELEVEN 淡大門市", at: [222.8, 193.6], addr: "北新路182巷5弄39號", kind: "convenience" },
  { name: "888生活百貨廣場", at: [176.7, 312.6], addr: "北新路182巷57號", kind: "shop" },
  { name: "北新藥局", at: [164.4, 341.4], addr: "北新路182巷63號", kind: "shop" },
  { name: "錄濠專業輸出", at: [246.7, 175.1], addr: "北新路182巷5弄29號", kind: "shop" },
  { name: "細川數位輸出館", at: [268.5, 155.5], addr: "北新路182巷5弄17號", kind: "shop" },
  { name: "來來影印", at: [268.8, 201.5], addr: "北新路182巷5弄27號", kind: "shop" },
  { name: "文苑", at: [293.5, 186.4], addr: "北新路182巷3弄12號", kind: "shop" },
  { name: "大旺影印店", at: [252.3, 170.3], addr: "北新路182巷5弄27號", kind: "shop" },
  { name: "健身工廠 淡水廠", at: [267.2, 262.1], addr: "北新路182巷16號B1", kind: "shop" }
].map(s => ({ ...s, area: '大學城' })));
