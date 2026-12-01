/* ====================== District 20: halls and rooms inside buildings ======================
   Drawn like the shops (18-shops.js): picked from the title card, the building is opened (its walls hidden) and the room
   shows at its own floor's height. From 淡江時報 (PDFs) and the university's space-rental pages (photos viewed only):
     宮燈表演廳、展覽廳、茶藝廳 (淡江時報 3257: the 宮燈教室 classrooms made over for clubs, facing the 覺軒 fish pond;
       full-height windows, lattice doors, a crabapple-shaped and a vase-shaped doorway inside, open trusses overhead,
       loose tables, a bar and tea tables, the art club's paintings on the walls). One room each in the wing OSM puts them
       in, in OSM's order; the stage, its size and the furniture are 推定.
     文錙音樂廳 (spacerental id=18: 252 seats, a Steinway, its plan and photos — a fan of nine curved rows in three blocks
       facing a curved stage, raised side boxes, warm red-orange slatted walls, light wood floor, blue-green seats): in the
       drum of 驚聲紀念大樓 (淡江時報 29869 puts it in 驚聲大樓; OSM's point is at the drum). Its floor is 推定 (ground).
     驚聲國際會議廳 (淡江時報 49035: 3rd floor; spacerental id=92: 175 seats, its photo — rows of long wooden tables with a
       microphone at each seat, dark chairs, a red curtain on the back wall, a five-seat head table): where in the floor is 推定.
     覺生國際會議廳 (淡江時報 49036: 10th floor of 覺生綜合大樓; spacerental id=124: 180 seats, a video wall): no photo —
       its seating is 示意 (rows of tables facing a screen).
     實驗劇場 (淡江時報 26178: 文學館 L209; 22996: rebuilt 2010 with a two-level seating gallery; 56396: a thrust stage,
       about 120 a night; photos — black floor and walls, light timber gallery frame): where in 文學館 is 推定.
     健康中心 (淡江時報 5665: under 海事博物館, M111): no photo — a waiting bench, a desk and two couches, 示意.
     達文西樂創基地 (USR page 56062: in 司令臺's ground floor; 淡江時報 49064, 51944: work tables, a laser cutter, 3D
       printers, a stair, white walls): the layout is 示意. */
function roomFrame(c, ax, Z) {   // a room's frame: P(a, b, z) a along ax, b across, z above its floor (at Z)
  const n = [-ax[1], ax[0]];
  const P = (a, b, z = 0) => [c[0] + ax[0] * a + n[0] * b, c[1] + ax[1] * a + n[1] * b, Z + z];
  const box = (a0, a1, b0, b1) => ccw([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)].map(q => q.slice(0, 2)));
  const slab = (a0, a1, b0, b1, z0, z1, col, top) => solid(box(a0, a1, b0, b1), Z + z0, Z + z1, col, top || col);
  const flat = (a0, a1, b0, b1, z, col) => shape([P(a0, b0, z), P(a1, b0, z), P(a1, b1, z), P(a0, b1, z)], col, .2);
  return { P, box, slab, flat, n };
}
function roomShell(R, L, W, H, floorCol, wallCol, open = []) {   // floor, walls round it (open: [side, a0, a1] gaps), edges of the ceiling
  let s = R.slab(-L / 2, L / 2, -W / 2, W / 2, -.25, 0, '#b9b6af', floorCol);
  const wall = (a0, a1, b0, b1) => R.slab(a0, a1, b0, b1, 0, H, wallCol, '#dedbd4');
  s += wall(-L / 2, -L / 2 + .2, -W / 2, W / 2) + wall(L / 2 - .2, L / 2, -W / 2, W / 2) + wall(-L / 2, L / 2, W / 2 - .2, W / 2);
  const gaps = open.filter(g => g[0] === 'front').sort((x, y) => x[1] - y[1]); let a = -L / 2;
  for (const [, g0, g1] of gaps) { if (g0 > a) s += wall(a, g0, -W / 2, -W / 2 + .2); a = g1; }
  if (a < L / 2) s += wall(a, L / 2, -W / 2, -W / 2 + .2);
  return s;
}
const chairsRow = (R, a0, a1, b, step, col, z = 0) => { let s = ''; for (let a = a0; a <= a1 + 1e-6; a += step) s += R.slab(a - .22, a + .22, b - .22, b + .22, z + .42, z + .48, col) + R.slab(a - .22, a + .22, b + .17, b + .22, z + .48, z + .95, col); return s; };

// 宮燈教室: the wing OSM puts the three rooms in, its front (glass, lattice doors) toward the 覺軒 pond
const GD_WING = 'w964276465';
function gongdengRooms() {
  const b = findBuilding(GD_WING); if (!b) return [];
  const { c, ax, L, W } = b.obb, n = [-ax[1], ax[0]], pond = [-138.5, 108];
  const side = ((pond[0] - c[0]) * n[0] + (pond[1] - c[1]) * n[1]) < 0 ? 1 : -1;   // flip so -b faces the pond
  const ax2 = [ax[0] * side, ax[1] * side], H = 3.8, l = L / 3;
  const at = k => [c[0] + ax[0] * (-L / 2 + l * (k + .5)), c[1] + ax[1] * (-L / 2 + l * (k + .5))];
  const rooms = [];
  // in OSM's order along the wing: 展覽廳 (north-west), 表演廳, 茶藝廳 (south-east)
  const order = [['宮燈展覽廳', 'exhibit'], ['宮燈表演廳', 'stage'], ['宮燈茶藝廳', 'tea']].sort((x, y) => 0);
  const mids = [0, 1, 2].map(at).sort((p, q) => ((p[0] - c[0]) * ax[0] + (p[1] - c[1]) * ax[1]) - ((q[0] - c[0]) * ax[0] + (q[1] - c[1]) * ax[1]));
  const toNW = mids.slice().sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]));   // north-west first (larger y - x)
  order.forEach(([name, kind], k) => {
    const mc = toNW[k], R = roomFrame(mc, ax2, 0);
    rooms.push({ name, kind, at: mc, look: [-ax2[1], ax2[0]], obj: obj(R.box(-l / 2, l / 2, -W / 2, W / 2), H + .5, () => {
      let s = roomShell(R, l - .1, W, H, '#b58a5e', '#efe9dc', [['front', -l / 2 + .4, l / 2 - .4]]);
      for (let a = -l / 2 + .5; a < l / 2 - .5; a += 1.1) s += R.flat(a, a + 1, -W / 2 + .05, -W / 2 + .1, 0, '#b8cfd4') ;   // (the floor line of the glass)
      for (let a = -l / 2 + .4; a < l / 2 - .3; a += 1.3) s += stick(R.P(a, -W / 2 + .1, 0), R.P(a, -W / 2 + .1, 3.2), .04, '#8a2f28');   // red lattice mullions of the glass front
      s += stick(R.P(-l / 2 + .4, -W / 2 + .1, 3.2), R.P(l / 2 - .4, -W / 2 + .1, 3.2), .04, '#8a2f28');
      for (let a = -l / 2 + 1; a < l / 2 - .5; a += 2.2) s += stick(R.P(a, -W / 2 + .3, H), R.P(a, W / 2 - .3, H), .07, '#6e4b34');   // the open trusses overhead
      if (kind === 'exhibit') {   // the art club's paintings on the back wall, a crabapple doorway in the side wall
        for (let a = -l / 2 + 1.2; a < l / 2 - 1; a += 2) s += shape([R.P(a, W / 2 - .22, 1.2), R.P(a + 1.3, W / 2 - .22, 1.2), R.P(a + 1.3, W / 2 - .22, 2.2), R.P(a, W / 2 - .22, 2.2)].reverse(), ['#c96a4a', '#5f8a9e', '#d9b44a', '#6e9a5a'][Math.round(a) & 3], .2);
        const d = []; for (let k2 = 0; k2 < 16; k2++) { const t = k2 / 16 * Math.PI * 2, r = .9 + .12 * Math.cos(t * 4); d.push(R.P(-l / 2 + .22, Math.cos(t) * r * .8, 1.2 + Math.sin(t) * r)); } s += shape(d, '#4a3a2c', .2);
        for (const a of [-1.5, 1.5]) s += R.slab(a - .6, a + .6, -.4, .4, 0, .8, '#e8e2d4', '#f4f0e6');   // display plinths
      } else if (kind === 'stage') {   // a low stage at the back, loose chairs facing it
        s += R.slab(-l / 2 + .3, l / 2 - .3, W / 2 - 3, W / 2 - .2, 0, .45, '#6e4b34', '#8a6040');
        for (const b2 of [-W / 2 + 1.5, -W / 2 + 2.6, -W / 2 + 3.7]) s += chairsRow(R, -l / 2 + 1.2, l / 2 - 1.2, b2, .9, '#2f3a44');
      } else {   // the bar along the back, low tea tables
        s += R.slab(-l / 2 + 1, l / 2 - 1, W / 2 - 1.4, W / 2 - .7, 0, 1.05, '#6e4b34', '#9a7a58');
        for (const [a, b2] of [[-2.2, -1.6], [0, -1.6], [2.2, -1.6], [-1.1, .4], [1.1, .4]]) { const q = R.P(a, b2);
          s += solid(polygon(q[0], q[1], .55, 10), .5, .56, '#7a5236', '#9a7050') + stick([q[0], q[1], 0], [q[0], q[1], .5], .06, '#5a3a26');
          for (let k2 = 0; k2 < 4; k2++) { const t = k2 * Math.PI / 2, cq = [q[0] + Math.cos(t) * .85, q[1] + Math.sin(t) * .85]; s += solid(polygon(cq[0], cq[1], .2, 8), 0, .4, '#8a5f3a', '#9a6f48'); } }
      }
      return s;
    }) });
  });
  return rooms;
}
const GD_ROOMS = gongdengRooms();

// 文錙音樂廳 in the drum of 驚聲紀念大樓: a fan of nine curved rows round a curved stage, side boxes, warm slatted walls
const MUSIC = { c: [171.9, -52.6], r: 10.3 };
function musicHall() {
  const { c, r } = MUSIC, toEnd = [.5898, .8075];   // the stage toward the building's tower end (推定)
  const ang0 = Math.atan2(toEnd[1], toEnd[0]), P = (a, d, z = 0) => [c[0] + Math.cos(ang0 + a) * d, c[1] + Math.sin(ang0 + a) * d, z];
  const arc = (d0, d1, a0, a1, n = 10) => { const p = []; for (let k = 0; k <= n; k++) p.push(P(a0 + (a1 - a0) * k / n, d1)); for (let k = n; k >= 0; k--) p.push(P(a0 + (a1 - a0) * k / n, d0)); return ccw(p.map(q => q.slice(0, 2))); };
  return obj(polygon(c[0], c[1], r, 24), 7, () => {
    let s = solid(polygon(c[0], c[1], r - .05, 32), -.2, 0, '#b9b6af', '#d2b48c');                             // light wood floor
    for (let k = 0; k < 32; k++) { const a0 = k / 32 * Math.PI * 2, a1 = (k + 1) / 32 * Math.PI * 2;          // warm red-orange slatted walls
      const p0 = [c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r], p1 = [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r];
      const back = Math.cos(a0 + Math.PI / 32 - ang0) > .35;   // full height behind the stage, low elsewhere so the room can be seen into
      s += shape([[...p0, 0], [...p1, 0], [...p1, back ? 6 : 1.2], [...p0, back ? 6 : 1.2]], k % 2 ? '#b8603e' : '#c46a46', .1); }
    s += solid(arc(0, 3.2, -1.0, 1.0), 0, .9, '#6e4b34', '#9a7350');                                          // the curved stage
    s += solid(arc(3.2, 3.4, -.9, .9), 0, .9, '#5a3a26', '#5a3a26');
    { const q = P(.3, 1.8); s += solid(ccw([[q[0] - .7, q[1] - .4], [q[0] + .7, q[1] - .4], [q[0] + .7, q[1] + .4], [q[0] - .7, q[1] + .4]]), .9, 1.9, '#1f1f22', '#2b2b2e'); }   // the Steinway
    for (let k = 0; k < 9; k++) {                                                                                 // nine curved rows, rising, in three blocks
      const d = 4.4 + k * .62, z = .12 + k * .22;
      for (const [a0, a1] of [[-.95, -.38], [-.3, .3], [.38, .95]]) {
        s += solid(arc(d - .1, d + .5, a0, a1, 6), 0, z, '#c9a57a', '#d8b88e');
        for (let a = a0 + .04; a < a1; a += .62 / d) { const q = P(a, d + .22); s += solid(polygon(q[0], q[1], .22, 6), z + .4, z + .48, '#3f8a86', '#4f9a96') + stick([q[0], q[1], z], [q[0], q[1], z + .4], .03, '#6e4b34'); }
      }
    }
    for (const sg of [-1, 1]) s += solid(arc(r - 1.4, r - .1, sg * 1.25, sg * 1.75, 6), 0, 1.8, '#a0583a', '#c9a57a');   // raised side boxes
    s += solid(arc(r - 1.6, r - .1, Math.PI - .35, Math.PI + .35, 6), 0, 2.4, '#5a5f63', '#6a6f73');                     // the control room at the back
    return s;
  });
}
// 驚聲國際會議廳 (3F): rows of long wooden tables, a microphone at each seat, a head table, a red curtain on the back wall
const JS_CONF_AT = [168.0, -62.5], JS_CONF_AX = [.5898, .8075];
function jsConference() {
  const R = roomFrame(JS_CONF_AT, JS_CONF_AX, 2 * 3.4), L = 15, W = 12, H = 3.2;
  return obj(R.box(-L / 2, L / 2, -W / 2, W / 2), 2 * 3.4 + H, () => {
    let s = roomShell(R, L, W, H, '#8a7f72', '#e9e5dc');
    s += R.slab(L / 2 - .4, L / 2 - .2, -W / 2 + .5, W / 2 - .5, .1, H - .2, '#9a2b2b');                     // the red curtain
    s += R.slab(L / 2 - 2, L / 2 - 1.2, -3, 3, 0, .78, '#8a6040', '#a7805a');                                    // the head table, five seats
    for (let b = -2.4; b <= 2.41; b += 1.2) s += chairsRow(R, L / 2 - .7, L / 2 - .7, b, 1, '#2b2b2d');
    for (let a = -L / 2 + 1.5; a < L / 2 - 3; a += 1.6) for (const [b0, b1] of [[-W / 2 + .7, -.6], [.6, W / 2 - .7]]) {   // rows of long tables, chairs behind
      s += R.slab(a, a + .55, b0, b1, .72, .77, '#9a7350', '#b08a63') + R.slab(a + .05, a + .1, b0, b1, 0, .72, '#7a5a3e');
      for (let b = b0 + .4; b < b1; b += .75) s += stick(R.P(a + .2, b, .77), R.P(a + .32, b, 1.05), .015, '#2b2b2d') + R.slab(a - .55, a - .15, b - .2, b + .2, .42, .48, '#2b2b2d');
    }
    return s;
  });
}
// 覺生國際會議廳 (10F of 覺生綜合大樓): rows of tables facing a video wall (示意)
function jueshengConference() {
  const b = findBuilding('w235418151'); if (!b) return null;
  const { c, ax, L, W } = b.obb, Z = 9 * 3.7, R = roomFrame(c, ax, Z), H = 3.4;
  return obj(R.box(-L / 2, L / 2, -W / 2, W / 2), Z + H, () => {
    let s = roomShell(R, L - .4, W - .4, H, '#7d7a76', '#e6e3dc');
    s += R.slab(L / 2 - .6, L / 2 - .4, -W / 2 + 2, W / 2 - 2, 1, 3, '#2a3440');                                // the video wall
    for (let a = -L / 2 + 1.5; a < L / 2 - 3; a += 1.5) { s += R.slab(a, a + .5, -W / 2 + 1, W / 2 - 1, .72, .77, '#c9c4ba', '#d8d3c8'); s += chairsRow(R, a - .45, a - .45, -W / 2 + 1.4, 1, '#3a3f52'); for (let bb = -W / 2 + 1.4; bb < W / 2 - 1; bb += .9) s += R.slab(a - .65, a - .25, bb - .2, bb + .2, .42, .48, '#3a3f52'); }
    return s;
  });
}
// 實驗劇場 (文學館 L209, 2F): a black box, a thrust stage, a light timber seating gallery
const THEATRE_AT = [147.0, 109.0];
function theatre() {
  const b = findBuilding('w285904595'), ax = b ? b.obb.ax : [1, 0], R = roomFrame(THEATRE_AT, ax, 3.6), L = 14, W = 11, H = 5;
  return obj(R.box(-L / 2, L / 2, -W / 2, W / 2), 3.6 + H, () => {
    let s = roomShell(R, L, W, H, '#232325', '#2b2b2e');
    s += R.slab(-2, 4, -2.5, 2.5, 0, .3, '#1a1a1c', '#2a2a2c');                                                 // the thrust stage
    for (const [b0, b1, z] of [[-W / 2 + .3, -W / 2 + 1.3, .45], [W / 2 - 1.3, W / 2 - .3, .45]]) s += R.slab(-L / 2 + 1, L / 2 - 1, b0, b1, 0, z, '#c9a57a', '#d8b88e');   // benches either side
    s += R.slab(-L / 2 + .3, -L / 2 + 2.6, -W / 2 + .3, W / 2 - .3, 2.4, 2.6, '#c9a57a', '#d8b88e');            // the upper gallery
    for (const bb of [-W / 2 + .4, 0, W / 2 - .4]) s += stick(R.P(-L / 2 + 2.5, bb, 0), R.P(-L / 2 + 2.5, bb, 2.4), .08, '#c9a57a');
    s += rail(R.P(-L / 2 + 2.6, -W / 2 + .3).slice(0, 2), R.P(-L / 2 + 2.6, W / 2 - .3).slice(0, 2), 3.6 + 2.6, 3.6 + 3.5, '#c9a57a');
    return s;
  });
}
// 健康中心 (under 海事博物館, M111): a waiting bench, a desk, two couches behind curtains (示意)
function clinic() {
  const b = findBuilding('w235418097'); if (!b) return null;
  const { c, ax } = b.obb, R = roomFrame(c, ax, 0), L = 12, W = 8, H = 3;
  return obj(R.box(-L / 2, L / 2, -W / 2, W / 2), H, () => {
    let s = roomShell(R, L, W, H, '#dcd8cf', '#f2f2ee');
    s += R.slab(-L / 2 + .5, -L / 2 + 4, -W / 2 + .4, -W / 2 + .9, .4, .46, '#6f8fa6');                         // a waiting bench
    s += R.slab(-1, 1.5, -.4, .4, 0, .78, '#c9c4ba', '#e6e3dc');                                                 // the desk
    for (const bb of [-1.8, 1.8]) s += R.slab(L / 2 - 2.4, L / 2 - .4, bb - .45, bb + .45, 0, .65, '#e9eef0', '#ffffff') + R.slab(L / 2 - 2.6, L / 2 - .2, bb + .6, bb + .65, .2, 1.9, '#a9c7d4');   // couches, curtains
    return s;
  });
}
// 達文西樂創基地 (司令臺 ground floor): work tables, a laser cutter, 3D printers, a stair up (示意)
const DAVINCI_AT = [-251, 338];
function davinci() {
  const b = findBuilding('w294286928'), ax = b ? b.obb.ax : [1, 0], R = roomFrame(DAVINCI_AT, ax, 0), L = 18, W = 8, H = 3.2;
  return obj(R.box(-L / 2, L / 2, -W / 2, W / 2), H, () => {
    let s = roomShell(R, L, W, H, '#d8d4cb', '#f3f2ee');
    for (const a of [-5, -1, 3]) s += R.slab(a - 1.2, a + 1.2, -1, 1, .74, .8, '#b83a33', '#c8463e') + R.slab(a - 1.1, a + 1.1, -.9, .9, 0, .74, '#9a9a96');   // work tables, red-checked cloths
    s += R.slab(L / 2 - 2.4, L / 2 - .4, W / 2 - 1.4, W / 2 - .3, 0, 1.1, '#3a3f44', '#4a5054');                 // the laser cutter
    for (const a of [-7.5, -6.6, -5.7]) s += R.slab(a - .35, a + .35, W / 2 - .9, W / 2 - .3, .8, 1.4, '#e9e9e6', '#f4f4f1') + R.slab(a - .4, a + .4, W / 2 - .95, W / 2 - .25, 0, .8, '#6a6f73');   // 3D printers on a bench
    for (let k = 0; k < 8; k++) s += R.slab(L / 2 - 4 + k * .3, L / 2 - 3.7 + k * .3, -W / 2 + .3, -W / 2 + 1.3, 0, .2 + k * .2, '#cfccc4', '#dad7cf');   // the stair up
    return s;
  });
}
// 同舟廣場 and 淡江願景牆, in 守謙國際會議中心's open ground-floor atrium (03-shouchien-gym.js): seen from outside, so their
// icons always show; the map looks in low from the open south side, at the wall
const SQ_AT = (sv, t) => { const c = [-63.4, 188.0], ax = [.8179, -.5753], n = [-ax[1], ax[0]]; return [c[0] + ax[0] * sv + n[0] * t, c[1] + ax[1] * sv + n[1] * t]; };
// 美食廣場 (淡江時報 408, 409: the old 龢德堂 dining hall under 松濤館 made into a food court in 1999, reached by a ramp
// and stairs; about 200 坪 of shared tables, some 13-16 stalls; 846: a long glass dish-washing room on its right; 1222
// (2025-09) photo after its renovation: one big hall, white square columns in a grid, light glossy floor tiles, long
// pale-pine tables on black metal legs with round wooden stools, the stall counters along a dark green far wall, a green
// side wall, slatted ceiling panels in wood and pale green). Under 松濤2館, at ground level as the map is flat; its place
// in the basement, the number of stalls drawn and the table rows are 推定.
const FOOD_AT = [150.5, -181.5], FOOD_AX = [-.7316, -.6817];
// The layout as the user marked it on the map (2026-12-01): stalls round three sides (the far wall and both ends), the
// tray return along the open side's middle, the way in beside it at the near end, every table's long side facing the
// tray return. The stall count per side and the tray return's length are read from that sketch (推定).
function foodCourt() {
  const R = roomFrame(FOOD_AT, FOOD_AX, 0), L = 30, W = 21, H = 3.4, GREEN = '#2f4a3c';
  const STALL = ['#c8352c', '#e8c34a', '#f4f3ee', '#2f6fb0', '#d9792f', '#5f9a68', '#8a3b2e', '#b07ab0'];
  const stall = (a0, a1, b0, b1, out, k) => {   // a counter, its kitchen behind, its sign on the wall (out: which wall, +1/-1 on b or 'a+'/'a-')
    let t = R.slab(a0, a1, b0, b1, 0, 1.05, '#d8d4cb', '#f0eee8'), col = STALL[k % STALL.length];
    if (out === 'b') t += shape([R.P(a0, W / 2 - .32, 2.4), R.P(a1, W / 2 - .32, 2.4), R.P(a1, W / 2 - .32, 2.9), R.P(a0, W / 2 - .32, 2.9)], col, .1);
    else { const a = out === 'a+' ? L / 2 - .32 : -L / 2 + .32, q = [R.P(a, b0, 2.4), R.P(a, b1, 2.4), R.P(a, b1, 2.9), R.P(a, b0, 2.9)]; t += shape(out === 'a+' ? q.reverse() : q, col, .1); }
    return t;
  };
  return obj(R.box(-L / 2, L / 2, -W / 2, W / 2), H, () => {
    let s = R.slab(-L / 2, L / 2, -W / 2, W / 2, -.25, 0, '#b9b6af', '#e4e2dc');                                  // light glossy tiles
    for (let a = -L / 2 + 2; a < L / 2; a += 2) s += R.flat(a, a + .03, -W / 2, W / 2, .01, '#d2d0ca');
    s += R.slab(-L / 2, L / 2, W / 2 - .3, W / 2, 0, H, GREEN, '#3a5848');                                         // the dark green walls behind the stalls
    s += R.slab(-L / 2, -L / 2 + .3, -W / 2, W / 2, 0, H, GREEN, '#3a5848') + R.slab(L / 2 - .3, L / 2, -W / 2, W / 2, 0, H, GREEN, '#3a5848');
    // the open side: a low wall (kept low so the room can be seen into), the way in near its -a end
    s += R.slab(-L / 2, -12, -W / 2, -W / 2 + .25, 0, 1.2, '#e9e7e1') + R.slab(-6.4, L / 2, -W / 2, -W / 2 + .25, 0, 1.2, '#e9e7e1');
    let k = 0;
    for (let a0 = -L / 2 + 2.6; a0 + 3.2 <= L / 2 - 2.6 + .01; a0 += 3.5) s += stall(a0, a0 + 3.2, W / 2 - 2.2, W / 2 - 1.6, 'b', k++);   // the far wall
    for (const [end, a0, a1] of [['a+', L / 2 - 2.2, L / 2 - 1.6], ['a-', -L / 2 + 1.6, -L / 2 + 2.2]])                              // both ends
      for (let b0 = -W / 2 + 1; b0 + 3 <= W / 2 - 2.4 + .01; b0 += 3.4) s += stall(a0, a1, b0, b0 + 3, end, k++);
    s += R.slab(-2.7, 8.2, -W / 2 + .8, -W / 2 + 1.6, 0, 1.0, '#9aa0a3', '#b9bcbf');                               // the tray return
    for (let a = -2.4; a < 8; a += .55) s += R.slab(a, a + .4, -W / 2 + .9, -W / 2 + 1.5, 1.0, 1.04, '#5a5f63');
    s += shape([R.P(-2.7, -W / 2 + .27, 1.4), R.P(8.2, -W / 2 + .27, 1.4), R.P(8.2, -W / 2 + .27, 2.2), R.P(-2.7, -W / 2 + .27, 2.2)].reverse(), '#2f6fb0', .1);   // its sign
    for (let a = -L / 2 + 5; a < L / 2 - 3; a += 6) for (let b = -W / 2 + 4; b < W / 2 - 3; b += 6) s += R.slab(a - .3, a + .3, b - .3, b + .3, 0, H, '#f4f4f1', '#f4f4f1');   // white columns in a grid
    for (let a = -L / 2 + 4.5; a < L / 2 - 4; a += 3.4) for (const b of [-W / 2 + 4.6, -W / 2 + 7.4, -W / 2 + 10.2, -W / 2 + 13]) {   // pale-pine tables, their long side toward the tray return
      s += R.slab(a - 1.3, a + 1.3, b - .4, b + .4, .73, .77, '#d8bf94', '#e2cba3');
      for (const e of [-1, 1]) s += stick(R.P(a + e, b, 0), R.P(a + e, b, .73), .03, '#2b2b2d');
      for (const sb of [-.75, .75]) for (const sa of [-.9, 0, .9]) { const q = R.P(a + sa, b + sb); s += solid(polygon(q[0], q[1], .2, 8), .62, .67, '#c9a57a', '#d8b88e') + stick([q[0], q[1], 0], [q[0], q[1], .62], .025, '#2b2b2d'); }
    }
    for (let a = -L / 2 + .5; a < L / 2; a += .9) s += R.slab(a, a + .35, W / 2 - 3.2, W / 2 - .3, H - .1, H, Math.round(a / .9) % 2 ? '#a9c4a0' : '#c9a57a');   // slatted ceiling over the far stalls
    return s;
  });
}
SHOPS.push(
  { id: 'foodcourt', name: '美食廣場 (地下樓)', building: '松濤2館 · 文錙藝術中心', floor: '地下 1 樓', at: [159.0, -170.0], kind: '美食街（13–16 攤）', hours: '', front: FOOD_AT, look: [.6817, -.7316], pitch: 55, zoom: 20.2 },
  { id: 'tongzhou', name: '同舟廣場', building: '守謙國際會議中心', floor: '1 樓中庭（半露天）', at: [-41.9, 178.2], kind: '廣場', hours: '', outside: true, front: SQ_AT(20, 13), look: [.5753, .8179], pitch: 80, zoom: 21.7 },   // low, under the floors above
  { id: 'visionwall', name: '淡江願景牆', building: '守謙國際會議中心', floor: '1 樓中庭', at: [-39.8, 189.1], kind: '公共藝術', hours: '', outside: true, front: SQ_AT(20.5, 15), look: [.5753, .8179], pitch: 82, zoom: 22.3 },

  ...GD_ROOMS.map(r => ({ id: 'gd-' + r.kind, name: r.name, building: '宮燈教室', only: '宮燈教室 ' + GD_WING, floor: '1 樓', at: r.at, look: r.look, pitch: 62, kind: r.kind === 'tea' ? '茶藝廳' : r.kind === 'stage' ? '表演廳' : '展覽廳', hours: '' })),
  { id: 'music', name: '文錙音樂廳', building: '驚聲紀念大樓', floor: '樓層推定', at: [171, -54], kind: '音樂廳（252 席）', hours: '', look: [.5898, .8075], pitch: 62 },
  { id: 'jsconf', name: '驚聲國際會議廳 (3F)', building: '驚聲紀念大樓', floor: '3 樓', at: [169, -61], kind: '會議廳（175 席）', hours: '', z: 6.8, look: JS_CONF_AX, pitch: 50 },
  { id: 'jgconf', name: '覺生國際會議廳 (10F)', building: '覺生綜合大樓', floor: '10 樓', at: [42, -101], kind: '會議廳（180 席）', hours: '', z: 33, pitch: 50, zoom: 19.3, look: [-.6108, -.7918] },   // farther: the camera stands near the 10th floor
  { id: 'theatre', name: '實驗劇場', building: '文學館', floor: '2 樓（L209）', at: [147, 109], kind: '劇場', hours: '', z: 3.6, pitch: 45, look: [-.6134, -.7898] },
  { id: 'clinic', name: '健康中心', building: '海事博物館', floor: '地下室（M111）', at: [198, 38], kind: '衛生保健組', hours: '', pitch: 45 },
  { id: 'davinci', name: '達文西樂創基地', building: '司令臺', floor: '1 樓', at: [-251, 338], kind: '自造工坊', hours: '', pitch: 45 },
);
LANDMARKS.push(
  { name: '美食廣場·室內', ids: [], build: foodCourt, unlisted: true, interior: '松濤2館 · 文錙藝術中心' },
  ...GD_ROOMS.map(r => ({ name: r.name + '·室內', ids: [], build: () => r.obj, unlisted: true, interior: '宮燈教室' })),   // the three together: the whole wing opens
  { name: '文錙音樂廳·室內', ids: [], build: musicHall, unlisted: true, interior: '驚聲紀念大樓', room: 'music' },
  { name: '驚聲國際會議廳·室內', ids: [], build: jsConference, unlisted: true, interior: '驚聲紀念大樓', room: 'jsconf' },
  { name: '覺生國際會議廳·室內', ids: [], build: jueshengConference, unlisted: true, interior: '覺生綜合大樓' },
  { name: '實驗劇場·室內', ids: [], build: theatre, unlisted: true, interior: '文學館' },
  { name: '健康中心·室內', ids: [], build: clinic, unlisted: true, interior: '海事博物館' },
  { name: '達文西樂創基地·室內', ids: [], build: davinci, unlisted: true, interior: '司令臺' },
);
