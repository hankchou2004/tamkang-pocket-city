/* ====================== District 17: the car parks, and the concrete cistern ======================
   The parks' outlines from OpenStreetMap (CAMPUS_EXTRAS, built by tools/build.py); what is on them after Street View
   screenshots and aerial views the user supplied (2012-2025, viewed only, not stored): dark asphalt with white stall
   lines, cars in about two bays of three, and what each park has of its own:
     A區 — a chain-link fence on a cobbled stone retaining wall, big banyans; B區 — paving, a meter pillar; C區 (文學館) —
     islands of clipped hedge with trees; C區 (商館) and D區 — stalls along the road; E區 — steel carports with slatted
     roofs over the stalls by 工學大樓, a stall for wheelchairs.
   The stalls' direction (along each area's long side), the cars and where each feature stands are 示意. The parks keep
   their own list entries and icons (CAMPUS_EXTRAS); these are their ground, drawn and movable but not listed again. */
const PARK_CARS = ['#e9e9e6', '#bfc3c6', '#55595e', '#2f3134', '#8b9399', '#3f5878', '#e9e9e6', '#a43a33', '#c9ccce'];
// the long side of a ring and its extent: { c, ax, L, W }
function ringBox(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = { L, ax: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }; }
  const ax = best.ax, n = [-ax[1], ax[0]], c0 = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
  const ss = r.map(p => (p[0] - c0[0]) * ax[0] + (p[1] - c0[1]) * ax[1]), tt = r.map(p => (p[0] - c0[0]) * n[0] + (p[1] - c0[1]) * n[1]);
  const s0 = Math.min(...ss), s1 = Math.max(...ss), t0 = Math.min(...tt), t1 = Math.max(...tt), sm = (s0 + s1) / 2, tm = (t0 + t1) / 2;
  return { c: [c0[0] + ax[0] * sm + n[0] * tm, c0[1] + ax[1] * sm + n[1] * tm], ax, n, L: s1 - s0, W: t1 - t0 };
}
const inRing = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// a parked car, in the cars' common shape and colours (the user: one style for every car)
const CAR_COLS = () => CAR_PALETTE;
function parkCar(c, ax, k) { const C = CAR_COLS(); return vehicleShape(c, ax, C[k % C.length]); }
// the middle lines of a narrow lane drawn as one thin outline (E區's lane round 松濤5館): each long edge paired with the
// edge facing it, the line half way between
function bandLines(fp) {
  const E = fp.map((a, i) => [a, fp[(i + 1) % fp.length]]).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 15), out = [], used = new Set();
  const dir = ([a, b]) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  E.forEach((e, i) => { if (used.has(i)) return; const u = dir(e); let best = -1, bd = 8;
    E.forEach((f, j) => { if (j === i || used.has(j)) return; const w = dir(f); if (Math.abs(u[0] * w[0] + u[1] * w[1]) < .97) return;
      const m = [(f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2], gap = Math.abs((m[0] - e[0][0]) * -u[1] + (m[1] - e[0][1]) * u[0]); if (gap < bd) { bd = gap; best = j; } });
    if (best < 0) return; used.add(i); used.add(best); const f = E[best], same = u[0] * dir(f)[0] + u[1] * dir(f)[1] > 0, f0 = same ? f[0] : f[1], f1 = same ? f[1] : f[0];
    out.push([[(e[0][0] + f0[0]) / 2, (e[0][1] + f0[1]) / 2], [(e[1][0] + f1[0]) / 2, (e[1][1] + f1[1]) / 2]]); });
  return out;
}
// one park area: asphalt, stall lines across its long side, cars in some stalls, and its own extras
function parkArea(ring, key, extras, o = {}) {   // o.bus: a bus park, wide bays and no cars; o.avoid: rings to keep clear
  const fp = ccw(ring), B = ringBox(fp), { c, ax, n, L, W } = B, P = (s, t) => [c[0] + ax[0] * s + n[0] * t, c[1] + ax[1] * s + n[1] * t];
  return obj(fp, 3, () => {
    let s = shape(atZ(fp, .07), '#5d5f61', .3);
    const rows = W >= 9 ? [-W / 2 + 2.6, W / 2 - 2.6] : [0];   // one row of stalls in a strip, two facing rows in a wide area
    const across = W >= 9 ? 5 : Math.min(5, W * .9);
    // a narrow strip along a road, or the lane bent round 松濤5館: the cars park along the road, end to end (the user's
    // notes, 2026-11-30), in stalls 6 m long marked by short lines across
    const runs = o.band ? bandLines(fp) : W < 4.5 && !o.bus ? [[P(-L / 2, 0), P(L / 2, 0)]] : null;
    if (runs) for (const [a, b] of runs) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], v = [-u[1], u[0]], hw = Math.min(1.25, W / 2);
      const at = (k2, t) => [a[0] + u[0] * k2 + v[0] * t, a[1] + u[1] * k2 + v[1] * t], e0 = o.band ? 2 : .5;
      for (let k = e0; k <= d - e0 + .01; k += 6) {
        s += edge([...at(k, -hw), .09], [...at(k, hw), .09], '#f1efe8', .05);
        if (k + 6 <= d - e0 + .01) PARK_SPOTS.push({ p: at(k + 3, 0), dir: u, lot: key, along: true });
      }
    }
    else for (const t of rows) for (let k = -L / 2 + 1.25, i = 0; k < L / 2 - 1.2; k += 2.5, i++) {
      const q = P(k, t); if (!inRing(q, fp) || (o.avoid || []).some(r => inRing(q, r))) continue;
      if (o.bus) continue;   // the bus park: its bays and buses below
      const a = P(k - 1.25, t - across / 2), b = P(k - 1.25, t + across / 2);
      if (inRing(a, fp) && inRing(b, fp)) s += edge([...a, .09], [...b, .09], '#f1efe8', .05);
      const face = t > 0 ? n : [-n[0], -n[1]];   // nose toward the area's edge (into the stall)
      PARK_SPOTS.push({ p: q, dir: face, lot: key });   // every stall free: the cars in them are the NPCs (proto/maplibre.js)
    }
    if (o.bus) {   // 校車停車場 (a 2025 Street View screenshot): bays 4 m wide, nose-in under a long vine-covered pergola. One school
      // shuttle parked in the bay farthest from 淡江大學站; the nearest bay is where 紅28 waits (it comes and goes)
      const n0 = Math.max(1, Math.floor((L - .5) / 4)), s0 = -n0 * 2, sc = [-46.3, 126.3];   // 淡江大學站's stop (OSM bus_stop node, with its shelter)
      for (let i = 0; i <= n0; i++) { const a = P(s0 + i * 4, -W / 2 + .4), b = P(s0 + i * 4, W / 2 - .4); s += edge([...a, .09], [...b, .09], '#f1efe8', .05); }
      const bays = Array.from({ length: n0 }, (_, i) => P(s0 + i * 4 + 2, 0)), d = q => Math.hypot(q[0] - sc[0], q[1] - sc[1]);
      const far = bays.reduce((m, q) => d(q) > d(m) ? q : m), near = bays.reduce((m, q) => d(q) < d(m) ? q : m);
      const strip = findBuilding('w294617265'), stc = strip ? strip.obb.c : c, ds = q => Math.hypot(q[0] - stc[0], q[1] - stc[1]);
      const back = ds(P(0, W / 2)) > ds(P(0, -W / 2)) ? 1 : -1;   // the pergola's side: away from the stop's strip (OSM w294617265), along the road
      const face = [n[0] * back, n[1] * back];
      PARK_SPOTS.push({ p: far, dir: face, lot: key, bus: 'shuttle' });   // the school shuttle's bay (the shuttle is an NPC)
      PARK_SPOTS.push({ p: near, dir: face, lot: key, bus: 'red28' });
      const pt = (k, t) => P(k, t * back);   // the pergola: posts along the back, beams over the bays, vines on top
      for (let k = s0; k <= -s0 + .01; k += 4) { s += stick([...pt(k, W / 2 - .5), 0], [...pt(k, W / 2 - .5), 3.3], .08, '#6d6a62') + stick([...pt(k, W / 2 - .5), 3.3], [...pt(k, -W / 2 + 2.5), 3.1], .06, '#6d6a62'); }
      for (let k = s0 + 1; k < -s0; k += 2.2) s += ball([...pt(k, -W / 2 + 2.6), 3.5], 1.5, soft('#5f8a4c'), .3);   // the vines up on the pergola, over its far ends by the station's wall (the user marked it)
    }
    return s + (extras ? extras(B, P, fp) : '');
  });
}
// A區: a chain-link fence on a cobbled stone wall along its outer side (away from the track, on the road; the user's
// note), banyans inside (their own parts)
function outerSign({ c, n }) {
  const T = typeof SPORTS !== 'undefined' ? SPORTS.tracks : [];
  if (!T.length) return 1;
  const t = T.map(q => avg(q.outer)).reduce((m, a) => Math.hypot(a[0] - c[0], a[1] - c[1]) < Math.hypot(m[0] - c[0], m[1] - c[1]) ? a : m);
  return (t[0] - c[0]) * n[0] + (t[1] - c[1]) * n[1] > 0 ? -1 : 1;
}
// the fence runs along every edge of the area that faces the outer side, following its notch (the user's note)
const parkFenceA = (B, P, fp) => {
  const sg = outerSign(B), out = [B.n[0] * sg, B.n[1] * sg]; let s = '';
  for (let i = 0; i < fp.length; i++) {
    const a = fp[i], b = fp[(i + 1) % fp.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue;
    let nx = [(b[1] - a[1]) / L, -(a[0] - b[0]) / L]; nx = [nx[0], nx[1]];
    const mid = [(a[0] + b[0]) / 2 + nx[0] * .3, (a[1] + b[1]) / 2 + nx[1] * .3]; if (inRing(mid, fp)) nx = [-nx[0], -nx[1]];   // outward
    if (nx[0] * out[0] + nx[1] * out[1] < .3) continue;   // only the outer side's edges
    const o = (p, k) => [p[0] + nx[0] * k, p[1] + nx[1] * k];
    s += solid(ccw([o(a, -.1), o(b, -.1), o(b, .5), o(a, .5)]), 0, .9, '#8f8b80', '#9d998e');
    for (let k = 0; k <= L + .01; k += 2.5) { const q = o([a[0] + (b[0] - a[0]) * k / L, a[1] + (b[1] - a[1]) * k / L], .2); s += stick([...q, .9], [...q, 2.9], .04, '#9ea3a6'); }
    for (const z of [1.2, 1.9, 2.6, 2.9]) s += stick([...o(a, .2), z], [...o(b, .2), z], .02, '#a9aeb1');
  }
  return s;
};
const banyansA = (B, P) => { const sg = outerSign(B); return [-B.L * .3, B.L * .15].map(k => treePart(P(k, sg * (B.W / 2 - 2)), 4.5, [[0, 0, 6, 3.2], [1.4, .8, 5.5, 2.4], [-1.4, -.8, 5.6, 2.5]], '#5f8a4c', '#7c6a58', .45)); };
// C區: rows of clipped hedge islands, a tree on each (the trees their own parts)
const parkHedges = () => '';   // the hedge islands are parts of their own (hedgeIslands)
const hedgeIslands = ({ L }, P) => { const out = []; for (let k = -L / 2 + 6; k < L / 2 - 4; k += 9) { const c = P(k, 0); out.push(obj(polygon(c[0], c[1], 2.4, 8), 1.3, () => { let s = ''; for (const d of [-1.5, 0, 1.5]) s += ball([...P(k + d, 0), .5], .7, soft('#5f8f45'), .2); return s; })); } return out; };
const hedgeTrees = ({ L }, P) => { const out = []; for (let k = -L / 2 + 6; k < L / 2 - 4; k += 9) out.push(treePart(P(k, 0), 3, [[0, 0, 4.2, 1.8]], '#5f8a4c', '#7a6352', .15)); return out; };
// E區: steel carports along the stalls: posts bent over the cars, slatted roofs
const parkCarports = ({ L, W }, P) => {
  let s = ''; const t0 = W >= 9 ? W / 2 - .3 : W / 2 - .2, t1 = t0 - 5.2, STEEL = '#c3c7c9';
  for (let k = -L / 2 + 1; k <= L / 2 - .9; k += 5) { s += stick([...P(k, t0), 0], [...P(k, t0), 2.6], .08, STEEL) + stick([...P(k, t0), 2.6], [...P(k, t1), 2.3], .07, STEEL); }
  for (let j = 0; j <= 8; j++) { const t = t0 - j * 5.2 / 8, z = 2.6 - j * .3 / 8; s += stick([...P(-L / 2 + 1, t), z], [...P(L / 2 - .9, t), z], .03, STEEL); }
  return s;
};
const PARK_EXTRAS = { 'A區停車場': [parkFenceA], 'E區停車場': [parkCarports] };
function carParks() {
  const out = [], trees = [], X = typeof CAMPUS_EXTRAS !== 'undefined' ? CAMPUS_EXTRAS : [];
  const stand = findBuilding('w294286928'), avoid = stand ? [toward(stand.obb.c, stand.ring, 1.15)] : [];   // keep clear of 司令臺
  for (const k of X) {
    if (k.kind !== 'parking' || !/區停車場|校車停車場/.test(k.name)) continue;
    const big = k.rings.reduce((m, r) => (m && ringBox(m).L * ringBox(m).W > ringBox(r).L * ringBox(r).W ? m : r), null);
    k.rings.forEach((r, i) => {
      let ex = (PARK_EXTRAS[k.name] || [])[0] || null;
      if (k.name === 'C區停車場' && r === big) ex = parkHedges;   // the big one by 文學館
      // E區: the carports only over the long strip by 工學大樓; the short strip, the narrow one and the lane round 松濤5館 have
      // none (the user's photos and notes)
      const band = k.name === 'E區停車場' && r.length > 8;   // the lane round 松濤5館
      if (k.name === 'E區停車場') ex = ringBox(ccw(r)).L > 50 && !band ? parkCarports : null;
      out.push(parkArea(r, k.name + i, ex, { bus: k.name === '校車停車場', avoid, band }));
      const B = ringBox(ccw(r)), P = (s, t) => [B.c[0] + B.ax[0] * s + B.n[0] * t, B.c[1] + B.ax[1] * s + B.n[1] * t];
      if (ex === parkHedges) trees.push(...hedgeIslands(B, P), ...hedgeTrees(B, P));
      if (k.name === 'A區停車場') trees.push(...banyansA(B, P));
    });
  }
  return out.concat(trees);   // the trees last, so the areas keep their keys
}

// the concrete water tank between the 工學 halls and the green-slatted building (OSM w295944799, man_made=water_tower; the
// user's unknown building 3, a Street View screenshot: a plain box of dark weathered concrete, a steel ladder up one
// side, moss on its flat top). About 2.6 m high.
const CISTERN = 'w295944799';
function cistern() {
  const b = findBuilding(CISTERN); if (!b) return null;
  const ring = ccw(b.ring), { c, ax } = b.obb, h = 2.6, side = toward(c, ring, 1)[0];
  return obj(ring, h + .3, () => {
    let s = solid(ring, 0, h, '#5f5d58', '#6f7a52');
    const a = [c[0] + (side[0] - c[0]) * 1.02, c[1] + (side[1] - c[1]) * 1.02];
    for (const o of [-.22, .22]) s += stick([a[0] + ax[0] * o, a[1] + ax[1] * o, 0], [a[0] + ax[0] * o, a[1] + ax[1] * o, h + .2], .025, '#b9bcbf');
    for (let z = .3; z < h; z += .3) s += stick([a[0] - ax[0] * .22, a[1] - ax[1] * .22, z], [a[0] + ax[0] * .22, a[1] + ax[1] * .22, z], .02, '#b9bcbf');
    return s;
  });
}

LANDMARKS.push(
  { name: '停車場鋪面', ids: [], build: carParks, unlisted: true },
  { name: '水塔（蓄水池）', ids: [CISTERN], build: cistern },
);
