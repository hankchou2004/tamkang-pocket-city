/* Tamkang University, Tamsui campus: shared palette, transforms and parts used by every district.
   Files in landmarks/ are joined in name order by tools/build.py, so this file comes first and each district file
   can use what an earlier file defines. Each district adds its buildings with LANDMARKS.push(...).
   Before writing a new part, look here: reuse keeps the look consistent (see CONTRIBUTING.md). */

const LANDMARKS = [];
// the parks' free stalls, for the cars that come and go (proto/maplibre.js visitors): { p, dir (unit, the way a parked
// car faces), lot, bus } in plot metres; filled as the parks are built (17-parking.js)
const PARK_SPOTS = [];
// the cars' colours, the same for parked and moving ones (the user: cars in colour)
const CAR_PALETTE = ['#c23b30', '#2e6db4', '#e0b23a', '#3f8f5a', '#c9ccce', '#2f3134', '#f2f2ee', '#8a4fa3', '#e07b39', '#3fa0b0'];
// one car or bus in the same simple shape as the cars on the roads (proto/maplibre.js buildMovers): a body and a cabin
// (a bus: body, a dark window band, a roof), pointing along dir
function vehicleShape(c, dir, col, bus = false, band = null) {
  const n = [-dir[1], dir[0]], P = (s, t) => [c[0] + dir[0] * s + n[0] * t, c[1] + dir[1] * s + n[1] * t];
  const box = (s0, s1, t0, t1) => ccw([P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)]);
  if (!bus) return solid(box(-2.1, 2.1, -.9, .9), .15, 1.15, col, col) + solid(box(-1.35, .95, -.8, .8), 1.15, 1.75, col, mix(col, '#ffffff', .1));
  return solid(box(-5.25, 5.25, -1.25, 1.25), .3, 1.4, band || col, band || col) + solid(box(-5.2, 5.2, -1.26, 1.26), 1.4, 2.4, '#3a4550', '#3a4550') +
    solid(box(-5.25, 5.25, -1.25, 1.25), 2.4, 2.95, col, col);
}
// one tree as its own part (so it can be moved alone on the development page): trunk height th, crown balls
// [dx, dy, dz, r] round p, in colour col
const treePart = (p, th, crowns, col, trunk = '#7a6352', tr = .25) => obj(polygon(p[0], p[1], 1.6, 8), th + 4, () => {
  let s = stick([p[0], p[1], 0], [p[0], p[1], th], tr, trunk);
  for (const [dx, dy, dz, r] of crowns) s += ball([p[0] + dx, p[1] + dy, dz], r, soft(col), .3);
  return s;
});
// circles [x, y, r] (plot metres) kept clear of the scene's trees: a landmark standing in the open pushes its own
const TREE_CLEAR = [];
// the checked shop lists of the neighbourhoods off campus (landmarks/21-*.js and on push to it; proto/maplibre.js lists them)
const AREA_SHOP_LIST = [];
const WALK_SOLID = {};   // 步行: a building's solid parts at ground level when it has a walk-through ({ id: [ring, ...] })

/* ---------- palette ---------- */
// 宮燈 palace style: tiled roof, red walls, vermilion columns, stone plinth, painted beams, lanterns
const ROOF = '#6d7870', RED_WALL = '#94433a', COLUMN = '#c44a35', GABLE = '#efe5d1', PLINTH = '#c9c1b1',
      PLINTH_TOP = '#ddd5c4', BEAM = '#4d7d77', LANTERN = '#f6efdc', LIT_LANTERN = '#fff3c4', POST = '#efede6';
// light modern buildings: white walls, granite, the common green-grey glass
const WHITE = '#f1efe8', WHITE_TOP = '#dcd9d0', GRANITE = '#cdb3a2', GRANITE_DK = '#b89c8b', GLASS = ['#8ea6ad', '#9db3b8'];

/* ---------- transforms ---------- */
/* District 宮燈教室 was first built on its own 200 m plot (turned 23°). Hand-placed points from that plot are carried
   into this campus plot by a rotation and shift fitted on 19 shared OSM buildings (max error 1 cm). */
const GD = { th: -37.500484231323476 * Math.PI / 180, tx: -90.81720371019892, ty: 59.3363176734548 };
const gdAx = ([x, y]) => [Math.cos(GD.th) * x - Math.sin(GD.th) * y, Math.sin(GD.th) * x + Math.cos(GD.th) * y];
const gd = p => { const r = gdAx(p); return [r[0] + GD.tx, r[1] + GD.ty]; };
const gdBack = ([x, y]) => { const dx = x - GD.tx, dy = y - GD.ty, c = Math.cos(GD.th), s = Math.sin(GD.th); return [c * dx + s * dy, -s * dx + c * dy]; };

/* ---------- plan helpers ---------- */
// a rectangle in plan, centre c, long axis ax (unit), length L along it, width W across
function frame(c, ax, L, W) {
  const nx = [-ax[1], ax[0]], P = (s, t) => [c[0] + ax[0] * s + nx[0] * t, c[1] + ax[1] * s + nx[1] * t];
  return { P, nx, ring: ccw([P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, W / 2), P(-L / 2, W / 2)]) };
}
const toward = (c, p, k) => p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]);
// a plain solid with no windows (stone piers, fascia, steps): toned sides and a top
const solid = (fp, z0, z1, col, topCol) => loft(atZ(fp, z0), atZ(fp, z1), n => tone(n, soft(col))) + shape(atZ(fp, z1), topCol || col, .5);

/* ---------- parts ---------- */
// a plain hall from its OSM outline: `levels` storeys of `floor` metres in one block style (for buildings with
// no photo, or a simple facade); returns a LANDMARKS build function
const plainHall = (id, levels, floor, st) => () => {
  const b = findBuilding(id); if (!b) return null;
  const ring = ccw(b.ring), h = levels * floor;
  return obj(ring, h + 1, () => block(ring, 0, h, { shop: 'none', floor, ...st }).draw());
};

// a white balustrade along p→q: slim posts every ~1.4 m and a top rail, drawn as lines (never a filled sheet)
function rail(p, q, z0, z1, col = '#f7f6f2') {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / 1.4));
  let s = '';
  for (let k = 0; k <= n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, y = p[1] + (q[1] - p[1]) * k / n; s += stick([x, y, z0], [x, y, z1], .06, col); }
  return s + edge([p[0], p[1], z1], [q[0], q[1], z1], col, .7);
}

// rows of tilted solar panels on light frames over a flat roof: rectangle centre c, axis ax, L × W, roof height z
const SOLAR = '#43536b';
function solarArray(c, ax, L, W, z) {
  const f = frame(c, ax, L, W); let s = '';
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = f.P(u * L / 2 * .9, v * W / 2 * .9); s += stick([q[0], q[1], z], [q[0], q[1], z + 1.6], .1, '#d8d6cf'); }
  for (let k = 0, n = Math.max(1, Math.floor(W / 2.4)); k < n; k++) {
    const t0 = -W / 2 + k * W / n, t1 = t0 + W / n * .8, a = f.P(-L / 2, t0), b = f.P(L / 2, t0), c2 = f.P(L / 2, t1), d = f.P(-L / 2, t1);
    s += shape([[a[0], a[1], z + 1.5], [b[0], b[1], z + 1.5], [c2[0], c2[1], z + 2.2], [d[0], d[1], z + 2.2]], SOLAR, .35);
  }
  return s;
}

// rooftop water tanks: n short upright cylinders with lids in a row along ax, centred on c, standing on the roof at z.
// Stainless blue-grey (not a plain grey, so the campus roof colouring leaves them alone).
function roofTanks(c, ax, n, z, r = .8, hgt = 1.6, col = '#b4c4cf') {
  let s = '';
  for (let k = 0; k < n; k++) {
    const off = (k - (n - 1) / 2) * r * 2.6, x = c[0] + ax[0] * off, y = c[1] + ax[1] * off;
    s += stick([x, y, z], [x, y, z + hgt], r, col) + shape(atZ(polygon(x, y, r, 6), z + hgt), mix(col, '#ffffff', .2), .35);
  }
  return s;
}
// a rooftop plant box (air-conditioning units, pumps): a low warm-grey solid, L along ax by W
const roofBox = (c, ax, L, W, z, hgt = 1.4, col = '#cbc2ad') => solid(frame(c, ax, L, W).ring, z, z + hgt, col, mix(col, '#ffffff', .15));

// a rectangle with round ends along ax (a guard booth's plan): centre c, length L along ax (ends included), width W
function stadium(c, ax, L, W, n = 8) {
  const P = frame(c, ax, 1, 1).P, r = W / 2, h = Math.max(0, L / 2 - r), pts = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; pts.push(P(h + r * Math.cos(a), r * Math.sin(a))); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; pts.push(P(-h + r * Math.cos(a), r * Math.sin(a))); }
  return ccw(pts);
}
// a rough boulder: an irregular base (L along ax by W) lofted to a smaller, lifted top
function boulder(c, ax, L, W, H, col, seed = 1) {
  const P = frame(c, ax, 1, 1).P, n = 9, base = [], top = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = .82 + (hashStr(seed + ':' + i) % 100) / 100 * .3;
    base.push(P(Math.cos(a) * L / 2 * k, Math.sin(a) * W / 2 * k));
    const q = P(Math.cos(a) * L / 2 * k * .72, Math.sin(a) * W / 2 * k * .62);
    top.push([q[0], q[1], H * (.85 + (hashStr(seed + 't' + i) % 100) / 100 * .15)]);
  }
  return loft(atZ(base, 0), top, n2 => tone(n2, soft(col))) + shape(top, mix(col, '#ffffff', .08), .4);
}
// bus stops drawn by hand: the scene's generic stop poles near these points are left out
const HANDMADE_STOPS = [];

// a point on a bent building's spine: the mean of ring vertices lying near station s along its axis
function spine(b, s, half = 6) {
  const { c, ax } = b.obb, pts = ccw(b.ring).filter(p => Math.abs((p[0] - c[0]) * ax[0] + (p[1] - c[1]) * ax[1] - s) < half);
  return pts.length ? avg(pts) : [c[0] + ax[0] * s, c[1] + ax[1] * s];
}
