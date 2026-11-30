/* ====================== District 8: 驚聲銅像廣場 ======================
   OSM: the plaza outline w235418102 (a circle about 35 m across) and the statue node 4502075222 (驚聲銅像).
   A photo the user supplied: a round plaza of grey cobbles laid in concentric rings, a ring of white pebbles at its
   edge, low stone steps all the way round it (the user's note, and two later photos), the dark statue on a dark pedestal at
   its edge, and tall palms behind. The number and height of the steps are read by eye from the photos (illustrative).
   Round it (a photo looking from the swimming pool, and the user's notes): a raised lawn held by a low curved wall with two
   gaps and steps, and a cobbled walk with black bollards along the kerb all the way round. The plaza, the statue and
   each palm are parts of their own. */
const JS_PLAZA = { c: [-178.1, 174.5], r: 17.2, statue: [-168.4, 166.3] };
function chingShengPlaza() {
  const { c, r, statue } = JS_PLAZA, [x, y] = c;
  const toStatue = Math.atan2(statue[1] - y, statue[0] - x), mid = toStatue + 1.15, span = 1.25;   // the steps' arc
  const arc = (r0, r1, a0, a1, n = 18) => { const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([x + Math.cos(a) * r1, y + Math.sin(a) * r1]); }
    for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([x + Math.cos(a) * r0, y + Math.sin(a) * r0]); }
    return ccw(p); };
  // three kinds of part, each movable on its own on the development page (the user): the plaza with its steps, lawn,
  // wall and walk; the statue; each palm
  const D = Math.PI / 180, RS = r + 4.7, RW = r + 6.8, RK = r + 9.6;
  const GAPS = [[209 * D, 217 * D], [21 * D, 29 * D]];   // the two gaps in the wall, with steps (the user marked them)
  const inGap = (a, m = 0) => GAPS.some(([g0, g1]) => { const t = ((a - g0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return t <= g1 - g0 + m || t >= 2 * Math.PI - m; });
  const plaza = obj(polygon(x, y, RK + .3, 32), 1.2, () => {
    let s = shape(atZ(polygon(x, y, r + .6, 48), .2), '#e9e6df', .3);                         // white pebble edge
    s += shape(atZ(polygon(x, y, r, 48), .23), '#a9a298', .4);                                 // cobbles
    for (const k of [.82, .62, .42, .22]) s += shape(atZ(polygon(x, y, r * k, 40), .24), k === .62 || k === .22 ? '#bbb4a9' : '#a59e93', .25);
    for (let k = 0; k < 4; k++) s += solid(arc(r + .7 + k * 1.0, r + 1.7 + k * 1.0, 0, Math.PI * 2, 48), 0, .22 * (k + 1), '#c9c5bd', '#d6d2ca');   // the steps, all the way round
    // past the top step a raised lawn held by a low curved concrete wall, all the way round (a Street View photo from the
    // swimming pool's side, viewed only, and the user's notes), broken by two gaps with a few steps up; outside it a
    // cobbled walk all the way round with short black bollards along its kerb. Sizes read from the photo (推定).
    const runs = [[GAPS[1][1], GAPS[0][0]], [GAPS[0][1], GAPS[1][0] + 2 * Math.PI]];
    for (const [a0, a1] of runs) {
      s += solid(arc(RS, RW, a0, a1, 24), 0, .85, '#8fae6c', '#9cbf78');                        // the raised lawn
      s += solid(arc(RW, RW + .3, a0, a1, 24), 0, .9, '#a7a59f', '#b5b3ad');                   // the low wall
    }
    for (const [g0, g1] of GAPS) for (let k = 0; k < 4; k++) s += solid(arc(RW + .3 - (k + 1) * (RW + .3 - RS) / 4, RW + .3 - k * (RW + .3 - RS) / 4, g0, g1, 6), 0, .2 * (k + 1), '#c9c5bd', '#d6d2ca');   // steps up in the gaps
    s += shape(atZ(arc(RW + .3, RK, 0, 2 * Math.PI, 64), .04), '#b7afa3', .3);                   // the cobbled walk
    for (let a = .01; a < 2 * Math.PI; a += 2.6 / (RK - .35)) {                                 // bollards along the kerb
      if (inGap(a, 4 * D)) continue;
      const bx = x + Math.cos(a) * (RK - .35), by = y + Math.sin(a) * (RK - .35);
      if (Math.hypot(bx + 159.1, by - 193.2) < 2 || Math.hypot(bx + 204.2, by - 168.4) < 3.5) continue;   // clear of the campus map board and 三化牆
      s += solid(ccw(rect(bx, by, .3, .3)), 0, .42, '#33302d', '#3c3936');
    }
    return s;
  });
  const statueObj = obj(ccw(rect(statue[0], statue[1], 1.6, 1.6)), 4, () =>
    solid(ccw(rect(statue[0], statue[1], 1.4, 1.4)), 0, 1.6, '#3f3b38', '#4a4643') +            // pedestal
    stick([statue[0], statue[1], 1.6], [statue[0], statue[1], 3.4], .32, '#3a3633') + ball([statue[0], statue[1], 3.65], .26, soft('#3a3633'), .3));
  const palms = [];
  for (let k = 0; k < 5; k++) {                                                                // palms on the raised lawn
    const a = mid - span + .2 + k * (2 * span - .4) / 4, px = x + Math.cos(a) * (r + 5.7), py = y + Math.sin(a) * (r + 5.7), h = 10 + (k % 2) * 2;
    palms.push(obj(polygon(px, py, 2.8, 8), h + .5, () => {
      let s = stick([px, py, 0], [px, py, h], .18, '#8d7a62');
      for (let f = 0; f < 8; f++) { const fa = f / 8 * Math.PI * 2, ex = px + Math.cos(fa) * 2.6, ey = py + Math.sin(fa) * 2.6;
        s += stick([px, py, h], [ex, ey, h - 1.1], .16, '#5f8a4c'); }
      return s;
    }));
  }
  return [plaza, statueObj, ...palms];
}
LANDMARKS.push({ name: '驚聲銅像廣場', ids: [], build: chingShengPlaza });
