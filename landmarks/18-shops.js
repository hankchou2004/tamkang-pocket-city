/* ====================== District 18: shops inside buildings ======================
   Shops that cannot be seen from outside: a card lists them when their building is picked, and picking a shop opens the
   building (its walls hidden) to show that floor with the shop's counter drawn after photos. Places from OpenStreetMap
   (shop nodes); the floor from the user. Each shop's size, which way its front faces (toward the hall's middle line, the
   corridor) and its fittings are read from the photos by eye (推定).
     麗文校園書局 (OSM node 4384925892, shop=books; a photo the user supplied, viewed only, not stored): a green fascia
       with a white panel (the name), green panels either side, glass double doors in the middle, wooden bookshelves
       inside, a round display table with green rings; a tiled corridor floor in front.
     Straight A Apple 授權校園店 (OSM node 9239394953, shop=computer; a photo the user supplied): a counter beside the
       bookshop: a light wood back wall with the black "Straight A" sign, white wall shelving of accessories, white
       display tables with light wood sides carrying laptops and a desktop screen.
     迦南中庭餐廳 (OSM node 4489678291, amenity=restaurant; a Street View screenshot the user supplied, 2025-02, viewed only):
       under the low wing of 商管大樓, open to the outside: a reddish timber deck, a red square column, a green wall panel,
       the counter at the back (a white sign band over a rolled-down shutter), round black metal café tables and chairs.
       Which way it opens (to the wing's outer side, nearest the node) is 推定. */
const SHOP_HALL = 'w292253711', SHOP_HALL_LOW = 'w461340669';   // 商管大樓: the tall wing, the low wing
const SHOPS = [
  { id: 'liwen', name: '麗文校園書局', building: '商管大樓', floor: '1 樓', at: [232.4, 84.84], kind: '書局', hours: '週一至週五 08:00–20:30，週六 09:00–18:00（OpenStreetMap）', w: 9, d: 6 },
  { id: 'straighta', name: 'Straight A Apple 授權校園店', building: '商管大樓', floor: '1 樓', at: [223.41, 84.49], kind: '3C 櫃位', hours: '', w: 5, d: 4.5 },
  { id: 'canaan', name: '迦南中庭餐廳', building: '商管大樓', floor: '1 樓（中庭）', at: [238.89, 94.98], kind: '餐廳', hours: '', w: 12, d: 9, hall: SHOP_HALL_LOW, out: true },
  // on 會文館's ground floor, opening onto the walk on the side facing 文學館: seen from outside, nothing to open
  { id: 'waffle', name: '小木屋鬆餅', building: '會文館', floor: '1 樓（店面朝文學館）', at: [122.6, 91.4], kind: '鬆餅', hours: '', outside: true, face: [.625, .783] },
  // in the basement of 覺生紀念圖書館 (a blog post of 2018, text only: katehuang301.pixnet.net/blog/posts/10349037482)
  { id: 'gujin', name: '古今中外', building: '覺生紀念圖書館', floor: '地下 1 樓', at: [101.03, -62.11], kind: '咖啡簡餐', hours: '週一至週五 10:00–22:00，週末 11:00–21:00（2018 年部落格）', w: 13, d: 10, hall: 'w235418149', end: true },
  // under 學生活動中心's colonnade (a Street View screenshot, 2025-02): seen from outside
  { id: 'post', name: '淡江大學郵局', building: '學生活動中心', floor: '1 樓騎樓', at: [29.3, -28.1], kind: '郵局', hours: '', outside: true },
  { id: 'postlocker', name: '淡江大學郵局i郵箱', building: '學生活動中心', floor: '1 樓騎樓', at: [29.3, -28.4], kind: 'i郵箱', hours: '', outside: true },
  { id: 'family', name: '全家便利商店', building: '會文館', floor: '1 樓（店面朝文學館）', at: [110.1, 102.2], kind: '便利商店', hours: '', outside: true, face: [.625, .783] },
];
// the floor: the hall's outline as a light tiled slab and a line drawing of its walls, the ceiling at 3.6 m
function shopFloor(id = SHOP_HALL) {
  const b = findBuilding(id); if (!b) return null;
  const ring = ccw(b.ring), H = 3.6;
  return obj(ring, H, () => {
    let s = shape(atZ(ring, .06), '#e9e4da', .4);
    for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length];
      edge([...p, .06], [...q, .06], '#8f8a82', .8); edge([...p, H], [...q, H], '#b9b4ab', .6); s += stick([...p, 0], [...p, H], .05, '#b9b4ab'); }
    return s;
  });
}
// a shop's box: centre c, along the hall's long side u, its front toward v; P(a, b, z) a point a along, b out from the back
function shopBox(shop) {
  const b = findBuilding(shop.hall || SHOP_HALL); if (!b) return null;
  const { c: hc, ax } = b.obb, n = [-ax[1], ax[0]], dn = (shop.at[0] - hc[0]) * n[0] + (shop.at[1] - hc[1]) * n[1];
  const ds = (shop.at[0] - hc[0]) * ax[0] + (shop.at[1] - hc[1]) * ax[1];
  // the front faces the hall's middle line (shop.out: its outer side; shop.end: the nearer end of its long side)
  const v = shop.end ? (ds < 0 ? [-ax[0], -ax[1]] : ax) : (dn > .5) !== !!shop.out ? [-n[0], -n[1]] : n;
  const along = shop.end ? n : ax;
  const c = [shop.at[0] - v[0] * shop.d / 2, shop.at[1] - v[1] * shop.d / 2];   // the node stands at the front
  shop.face = v;   // which way its front faces: the map looks at it from there
  const P = (a, bb, z = 0) => [c[0] + along[0] * a + v[0] * (bb - shop.d / 2), c[1] + along[1] * a + v[1] * (bb - shop.d / 2), z];
  const box = (a0, a1, b0, b1) => ccw([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)].map(p => p.slice(0, 2)));
  return { P, box };
}
function liwenShop() {
  const S = SHOPS.find(q => q.id === 'liwen'), B = shopBox(S); if (!B) return null;
  const { P, box } = B, W = S.w, D = S.d, GREEN = '#2f7a4a';
  return obj(box(-W / 2, W / 2, 0, D + .3), 3.4, () => {
    let s = shape(atZ(box(-W / 2, W / 2, 0, D), .08), '#c9a97c', .3);                                      // wood-look floor
    s += solid(box(-W / 2, W / 2, 0, .2), 0, 3.2, '#eeebe4', '#e2ded6');                                     // back wall
    for (const a of [-W / 2, W / 2 - .2]) s += solid(box(a, a + .2, 0, D), 0, 3.2, '#eeebe4', '#e2ded6');   // side walls
    s += solid(box(-W / 2, W / 2, D - .15, D + .1), 2.6, 3.3, GREEN, GREEN);                                  // the green fascia
    s += shape([P(-1.8, D + .11, 2.72), P(1.8, D + .11, 2.72), P(1.8, D + .11, 3.18), P(-1.8, D + .11, 3.18)], '#f4f3ee', .2);   // the white name panel
    for (const [a0, a1] of [[-W / 2, -1.4], [1.4, W / 2]]) s += solid(box(a0, a1, D - .12, D), 0, 2.6, GREEN, GREEN);   // green panels either side
    s += shape([P(-1.4, D - .05, 0), P(1.4, D - .05, 0), P(1.4, D - .05, 2.6), P(-1.4, D - .05, 2.6)], 'rgba(190,214,214,0.35)', .3);   // the glass doors
    s += stick(P(0, D - .04, 0), P(0, D - .04, 2.6), .03, '#c8cbcc');
    const BOOKS = ['#b2453a', '#3f6f9e', '#d9b44a', '#5b8a4f', '#7a5a8c'];
    for (let a = -W / 2 + .4, k = 0; a < W / 2 - 1; a += 1.1, k++) {                                        // bookshelves along the back
      s += solid(box(a, a + 1, .2, .7), 0, 2.2, '#8a6a4a', '#9a7a58');
      for (let z = .5; z < 2.1; z += .45) s += shape([P(a + .08, .71, z), P(a + .92, .71, z), P(a + .92, .71, z + .3), P(a + .08, .71, z + .3)], BOOKS[(k + Math.round(z * 3)) % BOOKS.length], .1);
    }
    for (const a of [-W / 2 + .8, W / 2 - 1.2]) s += solid(box(a, a + .5, 1.5, D - 1.2), 0, 1.8, '#8a6a4a', '#9a7a58');   // shelves along the sides
    const t = P(0, D * .55); s += solid(polygon(t[0], t[1], 1.1, 18), 0, .85, '#b08a63', '#c9a97c');            // the round display table
    for (const z of [.3, .55]) s += solid(polygon(t[0], t[1], 1.12, 18), z, z + .06, '#3f8a5a', '#3f8a5a');
    return s;
  });
}
function straightAShop() {
  const S = SHOPS.find(q => q.id === 'straighta'), B = shopBox(S); if (!B) return null;
  const { P, box } = B, W = S.w, D = S.d, WOOD = '#e2c999';
  return obj(box(-W / 2, W / 2, 0, D), 3.4, () => {
    let s = shape(atZ(box(-W / 2, W / 2, 0, D), .08), '#e6ddd0', .3);
    s += solid(box(-W / 2, W / 2, 0, .25), 0, 3.0, WOOD, WOOD);                                              // the light wood back wall
    s += shape([P(.2, .26, 1.9), P(1.4, .26, 1.9), P(1.4, .26, 2.3), P(.2, .26, 2.3)], '#2b2b2b', .1);        // the black sign
    s += solid(box(-W / 2, -W / 2 + .35, .25, D - .4), 0, 2.4, '#f3f2ee', '#ffffff');                          // white wall shelving
    for (let b0 = .6; b0 < D - .6; b0 += .55) for (let z = .8; z < 2.2; z += .4) s += shape([P(-W / 2 + .36, b0, z), P(-W / 2 + .36, b0 + .35, z), P(-W / 2 + .36, b0 + .35, z + .25), P(-W / 2 + .36, b0, z + .25)], '#cfd3d6', .05);
    for (const [a0, a1, b0, b1] of [[-1.6, .2, 1.0, 1.7], [.6, 2.2, 1.3, 2.0], [-.4, 1.6, 2.8, 3.5]]) {       // white display tables, light wood sides
      s += solid(box(a0, a1, b0, b1), 0, .9, WOOD, '#fbfbf9');
      const m = P((a0 + a1) / 2, (b0 + b1) / 2); s += solid(ccw([[m[0] - .2, m[1] - .15], [m[0] + .2, m[1] - .15], [m[0] + .2, m[1] + .15], [m[0] - .2, m[1] + .15]]), .9, .93, '#9aa0a4', '#b9bec1');   // a laptop
    }
    const q = P(.9, 3.15); s += stick([q[0], q[1], .9], [q[0], q[1], 1.5], .14, '#c9cdd0');                    // the desktop screen
    return s;
  });
}
function canaanShop() {
  const S = SHOPS.find(q => q.id === 'canaan'), B = shopBox(S); if (!B) return null;
  const { P, box } = B, W = S.w, D = S.d, CHAIR = '#2e2e30';
  return obj(box(-W / 2, W / 2, 0, D), 3.6, () => {
    let s = shape(atZ(box(-W / 2, W / 2, 0, D), .08), '#8a5c4a', .3);                                       // the timber deck
    for (let b0 = .6; b0 < D; b0 += .6) s += shape([P(-W / 2, b0, .09), P(W / 2, b0, .09), P(W / 2, b0 + .04, .09), P(-W / 2, b0 + .04, .09)], '#74493a', 0);
    s += solid(box(-3.5, 3.5, 0, .4), 0, 3.2, '#f1efe9', '#e2ded6');                                         // the counter's back wall
    s += solid(box(-3.5, 3.5, .4, .55), 2.35, 2.85, '#eef2f4', '#eef2f4');                                    // the sign band
    s += shape([P(-2.8, .56, 2.45), P(2.8, .56, 2.45), P(2.8, .56, 2.75), P(-2.8, .56, 2.75)], '#8fb3c8', .1);
    s += shape([P(-3.2, .42, .9), P(3.2, .42, .9), P(3.2, .42, 2.3), P(-3.2, .42, 2.3)], '#b9bab6', .3);    // the rolled-down shutter
    s += solid(box(-3.4, 3.4, .4, .95), 0, .9, '#e7e3da', '#d9d3c7');                                        // the counter
    s += solid(box(-W / 2, -W / 2 + .3, 0, D * .6), 0, 3.2, '#2f7a4a', '#2f7a4a');                            // the green wall
    s += solid(box(3.9, 4.7, 2.2, 3.0), 0, 3.6, '#c8352c', '#c8352c');                                       // the red column
    for (const [a, b] of [[-3.5, 3.2], [-.8, 4.2], [1.8, 5.8], [-2.6, 6.6], [3.8, 7.2], [.6, 7.4]]) {       // round café tables, chairs about them
      const q = P(a, b); s += solid(polygon(q[0], q[1], .42, 12), .7, .74, '#2b2b2d', '#3a3a3c') + stick([q[0], q[1], 0], [q[0], q[1], .7], .04, '#2b2b2d');
      for (const k of [0, 1, 2]) { const ang = k * 2.1 + a, cx = q[0] + Math.cos(ang) * .75, cy = q[1] + Math.sin(ang) * .75;
        s += solid(polygon(cx, cy, .2, 6), .44, .48, CHAIR, CHAIR) + stick([cx, cy, .48], [cx + Math.cos(ang) * .18, cy + Math.sin(ang) * .18, .9], .025, CHAIR); }
    }
    return s;
  });
}
// 會文館's shopfronts (two Street View screenshots the user supplied, viewed only; the user: they face 文學館): along the
// wall that faces 文學館, from its north-west end, 全家 (a wood lattice, then glass doors and windows under a white sign
// band with green and blue stripes, navy panels low on the right), a white wall with a window, a painted mural, then
// 小木屋鬆餅 (a timber front with a serving window and a glass door); a dark grey canopy over each. Their places along the
// wall come from the OSM nodes; widths and heights are read from the screenshots (推定).
function hweiWenFronts() {
  const b = findBuilding('w235418091'); if (!b) return null;
  const A = [109.0, 108.2], Bq = [128.8, 92.4], L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), u = [(Bq[0] - A[0]) / L, (Bq[1] - A[1]) / L], n = SHOPS.find(q => q.id === 'waffle').face;
  const P = (sv, t, z = 0) => [A[0] + u[0] * sv + n[0] * t, A[1] + u[1] * sv + n[1] * t, z];   // sv along the wall, t out from it
  const WAF = SHOPS.find(q => q.id === 'waffle'), FAM = SHOPS.find(q => q.id === 'family');
  FAM.front = WAF.front = P(14, 3).slice(0, 2);   // where the map looks: the walk before the two (each can have its own view set on the development page)
  // 文學館 stands close in front of this wall: the map looks along the walk, from the end each shop is nearer, a little
  // in toward the wall (seen straight on, 文學館 hides them)
  const look = k => { const d = [u[0] * k * .85 - n[0] * .5, u[1] * k * .85 - n[1] * .5], l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; };
  FAM.look = look(-1); WAF.look = look(-1);   // both from the 鬆餅 end: the other end is thick with trees
  const box = (s0, s1, t0, t1) => ccw([P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)].map(p => p.slice(0, 2)));
  const face = (s0, s1, z0, z1, col, t = .08) => shape([P(s0, t, z0), P(s1, t, z0), P(s1, t, z1), P(s0, t, z1)], col, .2);
  const canopy = (s0, s1) => solid(box(s0, s1, 0, 1.3), 3.05, 3.3, '#4a4e52', '#55595d');
  return obj(box(.4, 24.6, -.2, 1.5), 3.4, () => {
    let s = '';
    // 全家便利商店
    s += solid(box(.6, 2.4, 0, .25), 0, 2.8, '#a27a55', '#b08a64');                                          // the wood lattice
    for (let z = .3; z < 2.7; z += .35) s += face(.6, 2.4, z, z + .06, '#7f5d3f', .26);
    s += face(2.4, 10.6, 0, 3.05, '#f1f0ec');                                                                 // white front
    s += face(4.2, 9.6, 2.45, 2.85, '#f7f7f4', .1);                                                           // the sign band
    s += face(4.2, 4.9, 2.45, 2.85, '#2f8a4a', .11) + face(4.9, 5.4, 2.45, 2.85, '#2f6fb0', .11);
    s += face(2.8, 9.6, .3, 2.3, 'rgba(176,206,214,0.55)', .12);                                              // glass doors and windows
    s += face(2.8, 5.6, .3, 1.0, '#2a3b6b', .13);                                                             // navy panels low
    s += canopy(2.2, 10.8);
    s += face(10.6, 13, 0, 3.05, '#f1f0ec') + face(11, 12.6, .9, 2.3, 'rgba(176,206,214,0.5)', .12);         // white wall, a window
    for (const [s0, h] of [[10.9, .9], [11.5, 1.2], [13.2, .7]]) s += solid(box(s0, s0 + .5, .3, .7), 0, h, '#2f6fd1', '#3f7fe0');   // blue crates
    // the mural
    s += face(13.2, 17.4, .2, 2.7, '#7fb5c9');
    for (const [s0, s1, z0, z1, c] of [[13.4, 14.8, .3, 1.3, '#5f9a68'], [14.6, 16.2, 1.0, 2.2, '#e9a64a'], [15.8, 17.2, .4, 1.4, '#3f6f9e'], [13.6, 15, 1.8, 2.6, '#d9c36a']]) s += face(s0, s1, z0, z1, c, .1);
    // 小木屋鬆餅
    s += solid(box(17.6, 23.8, 0, .35), 0, 3.05, '#a9784c', '#b8875a');                                     // the timber front
    for (let z = .35; z < 3; z += .3) s += face(17.6, 23.8, z, z + .04, '#8a5f3a', .36);
    s += face(18.2, 21.2, 1.0, 2.2, 'rgba(236,206,150,0.75)', .37);                                           // the serving window, lit inside
    s += face(18.2, 21.2, .95, 1.0, '#7a5434', .38);
    s += face(21.6, 22.9, 0, 2.3, 'rgba(176,206,214,0.55)', .37);                                             // the glass door
    s += face(20, 22, 2.62, 2.92, '#e9dfc6', .37);                                                            // the name board
    s += canopy(17.4, 24.2);
    return s;
  });
}
// 古今中外 (OSM node, a deli, inside 覺生紀念圖書館; a blog post of October 2018, read as text only: a campus restaurant
// since 1996, Western dishes with some Chinese ones, in the library's basement down a flight of stairs from the path;
// a streamlined counter just inside the door, the feel of an old-style Western restaurant, warm yellow light, roomy).
// The basement is drawn at the ground, as the map is flat. Its size, the curve of the counter, the tables, chairs and
// lamps are 示意 (no photo seen): only the counter by the door, the warm light and the room come from the post.
function gujinShop() {
  const S = SHOPS.find(q => q.id === 'gujin'), B = shopBox(S); if (!B) return null;
  const { P, box } = B, W = S.w, D = S.d, WOOD = '#7a5236', SEAT = '#8a3b2e';
  return obj(box(-W / 2, W / 2, 0, D), 3.2, () => {
    let s = shape(atZ(box(-W / 2, W / 2, 0, D), .08), '#b58a5e', .3);                                       // warm wooden floor
    for (const [a0, a1, b0, b1] of [[-W / 2, W / 2, 0, .2], [-W / 2, -W / 2 + .2, 0, D], [W / 2 - .2, W / 2, 0, D]]) s += solid(box(a0, a1, b0, b1), 0, 3.0, '#e8dcc4', '#d9ccb2');   // cream walls
    s += solid(box(-W / 2, -1.2, D - .15, D), 0, 3.0, '#e8dcc4', '#d9ccb2') + solid(box(1.2, W / 2, D - .15, D), 0, 3.0, '#e8dcc4', '#d9ccb2');   // the front, the door in the middle
    // the streamlined counter just inside the door, on its left: a quarter-round sweep
    const cc = P(-3.2, D - 2.6), r0 = 1.6, r1 = 2.3, arc = [];
    for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 20; arc.push(P(-3.2 - Math.cos(a) * r1, D - 2.6 + Math.sin(a) * r1)); }
    for (let k = 10; k >= 0; k--) { const a = Math.PI * k / 20; arc.push(P(-3.2 - Math.cos(a) * r0, D - 2.6 + Math.sin(a) * r0)); }
    s += solid(ccw(arc.map(q => q.slice(0, 2))), 0, 1.05, WOOD, '#f0e6d2');
    for (const [a, b] of [[-4.6, 1.2], [-1.6, 3.0], [1.6, 3.0], [4.4, 3.0], [-1.6, 6.0], [1.6, 6.0], [4.4, 6.0]]) {   // tables, chairs either side
      const q = P(a, b); s += solid(ccw([[q[0] - .45, q[1] - .45], [q[0] + .45, q[1] - .45], [q[0] + .45, q[1] + .45], [q[0] - .45, q[1] + .45]]), .72, .76, WOOD, '#8a6040') + stick([q[0], q[1], 0], [q[0], q[1], .72], .05, WOOD);
      for (const e of [-.8, .8]) { const c = P(a + e, b); s += solid(ccw([[c[0] - .22, c[1] - .22], [c[0] + .22, c[1] - .22], [c[0] + .22, c[1] + .22], [c[0] - .22, c[1] + .22]]), .42, .5, SEAT, SEAT); }
      s += stick(P(a, b, 2.9), P(a, b, 2.3), .015, '#5a4a3a') + ball(P(a, b, 2.2), .16, soft(LIT_LANTERN), .1);    // a warm lamp over each
    }
    return s;
  });
}
// the post office (OSM node 2958048931) and its i郵箱 (node 9625808383) under 學生活動中心's colonnade, after a Street
// View screenshot the user supplied (2025-02, viewed only): a glass front under a green 郵局 POST sign band, a wide
// yellow-green i郵箱 locker with a screen to the right of the door, a red and a green post box by the columns to the left.
// Drawn on the hall's wall behind the colonnade (16-small... 09-campus-buildings.js draws the colonnade); widths read
// from the screenshot (推定).
// the walk before the post office is open in the screenshot (potted plants, no trees): the scene's trees there are left out
{ const b = findBuilding('w235418142'); if (b) { const { c, ax, W } = b.obb, n = [-ax[1], ax[0]];
  for (let sv = 3; sv <= 21; sv += 3) TREE_CLEAR.push([c[0] + ax[0] * sv + n[0] * (W / 2 + 6), c[1] + ax[1] * sv + n[1] * (W / 2 + 6), 4.5]); } }
function postOffice() {
  const b = findBuilding('w235418142'); if (!b) return null;
  const { c, ax, W } = b.obb, n = [-ax[1], ax[0]], P = (sv, t, z = 0) => [c[0] + ax[0] * sv + n[0] * (W / 2 + t), c[1] + ax[1] * sv + n[1] * (W / 2 + t), z];
  const box = (s0, s1, t0, t1) => ccw([P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)].map(p => p.slice(0, 2)));
  const face = (s0, s1, z0, z1, col, t = .4) => shape([P(s0, t, z0), P(s1, t, z0), P(s1, t, z1), P(s0, t, z1)], col, .2);
  for (const id of ['post', 'postlocker']) { const S = SHOPS.find(q => q.id === id); S.front = P(10.5, 1).slice(0, 2); S.look = [-n[0], -n[1]]; S.pitch = 72; S.zoom = 21.6; }   // close and low: under the colonnade's roof, inside the trees before it
  return obj(box(4.6, 20, 0, 3.2), 3.6, () => {
    let s = solid(box(9, 15.5, -.1, .35), 0, 3.6, '#eceae4', '#e2dfd8');   // the post office front, a little proud of the wall                                                            // the post office front
    s += face(9.2, 15.3, 2.75, 3.2, '#2f8a4a', .37) + face(12.6, 14.4, 2.82, 3.12, '#f4f3ee', .39);               // the green sign band, its POST panel
    s += face(9.4, 15.1, .1, 2.6, '#9fb9c2', .37);                                             // glass front and doors
    s += stick(P(12.2, .4, .1), P(12.2, .4, 2.6), .03, '#c8cbcc');
    s += lockerModel((a, b, z = 0) => P(6.7 + a, .3 + b, z));   // the i郵箱, to the right of the door
    for (const [sv, col] of [[17.6, '#c8352c'], [18.5, '#2f8a4a']]) {                                         // the red and the green post boxes
      s += solid(box(sv, sv + .6, 2.6, 3.1), 0, 1.0, col, col) + solid(box(sv - .05, sv + .65, 2.55, 3.15), 1.0, 1.12, col, col); }
    return s;
  });
}
// the i郵箱 lockers of 商管學院 and 松濤五館 (OSM nodes 9625809770, 9625809122; Street View screenshots the user supplied,
// 2025-02): the same cabinet as the post office's, its back to the nearest wall. Its size is read from the screenshots (推定).
// one i郵箱 for all three (the user: they are the same, only set at different angles): a yellow-green cabinet 3 m wide,
// 2 m high, 0.75 m deep, a cap over it, its doors, a small dark screen. P(a, b, z): a along it, b out from its back
function lockerModel(P) {
  const box = (a0, a1, b0, b1) => ccw([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)].map(q => q.slice(0, 2)));
  let s = solid(box(-1.5, 1.5, 0, .75), 0, 2.0, '#b6cf3c', '#c4dc4c') + solid(box(-1.6, 1.6, -.05, .85), 2.0, 2.12, '#9fb52e', '#aac03a');
  for (let k = 1; k < 5; k++) { const q = P(-1.5 + k * .6, .76); s += edge([q[0], q[1], .1], [q[0], q[1], 1.95], '#8ea32a', .05); }
  return s + shape([P(-.6, .77, 1.1), P(0, .77, 1.1), P(0, .77, 1.6), P(-.6, .77, 1.6)], '#2b3a4a', .1);
}
function lockerAt(at, w) {
  let best = null;   // the nearest wall: its direction and which way is out
  for (const b of SCENE.buildings) { const r = b.ring; if (Math.hypot(b.obb.c[0] - at[0], b.obb.c[1] - at[1]) > 80) continue;
    for (let i = 0; i < r.length; i++) { const a = r[i], q = r[(i + 1) % r.length], dx = q[0] - a[0], dy = q[1] - a[1], L2 = dx * dx + dy * dy; if (L2 < 1) continue;
      const t = Math.max(0, Math.min(1, ((at[0] - a[0]) * dx + (at[1] - a[1]) * dy) / L2)), px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(at[0] - px, at[1] - py);
      if (!best || d < best.d) best = { d, u: [dx / Math.sqrt(L2), dy / Math.sqrt(L2)], back: d > .01 ? [(px - at[0]) / d, (py - at[1]) / d] : [0, 0] }; } }
  const u = best ? best.u : [1, 0], back = best && best.d > .01 ? best.back : [-u[1], u[0]];
  const k = best && best.d < 6 ? best.d - .05 : 0, o = [at[0] + back[0] * k, at[1] + back[1] * k];   // its back against the wall (when the wall is close)
  const P = (a, b, z = 0) => [o[0] + u[0] * a - back[0] * b, o[1] + u[1] * a - back[1] * b, z];   // b: out from the wall
  const fp = ccw([P(-1.8, -.1), P(1.8, -.1), P(1.8, 1), P(-1.8, 1)].map(q => q.slice(0, 2)));
  return obj(fp, 2.3, () => lockerModel(P));
}
LANDMARKS.push(
  { name: '郵局與i郵箱', ids: [], build: postOffice, unlisted: true },
  { name: 'i郵箱（商管學院、松濤五館）', ids: [], build: () => [lockerAt([197.5, 130.1]), lockerAt([249.1, -218.9])], unlisted: true },
  { name: '覺生紀念圖書館·室內', ids: [], build: () => shopFloor('w235418149'), unlisted: true, interior: '覺生紀念圖書館' },
  { name: '古今中外·室內', ids: [], build: gujinShop, unlisted: true, interior: '覺生紀念圖書館' },
  { name: '會文館店面', ids: [], build: hweiWenFronts, unlisted: true },
  { name: '商管大樓·室內', ids: [], build: () => [shopFloor(SHOP_HALL), shopFloor(SHOP_HALL_LOW)].filter(Boolean), unlisted: true, interior: '商管大樓' },
  { name: '迦南中庭餐廳·室內', ids: [], build: canaanShop, unlisted: true, interior: '商管大樓' },
  { name: '麗文校園書局·室內', ids: [], build: liwenShop, unlisted: true, interior: '商管大樓' },
  { name: 'Straight A·室內', ids: [], build: straightAShop, unlisted: true, interior: '商管大樓' },
);
