/* ====================== District 23: 金雞母 (off campus) ======================
   淡大金雞母社區 (一期, 二期) by 北新路184巷, east of 工學館 (proto/maplibre.js AREAS). Buildings: OpenStreetMap's
   outlines of the community's blocks (A-B, C-D, E-F, G-H, I-J-K, L ...) and its two guard houses. Storeys: six (信義房屋
   and 樂居 community pages: 一期 6 floors, 二期A 5-6, A and B blocks 6); the guard houses one, the shed without a name
   two (推定). From the Esri World Imagery satellite view (viewed only): each roof's colour and the tin sheds on some.
   Shopfronts on the walls facing 北新路184巷 and its 142弄 (the community's shops), 4-6 m each. Google Street View
   (viewed only): the blocks' ochre tiles over a dark grey ground floor; the shops' signs and awnings 推定. The few shophouses OSM leaves out
   are laid along the lanes like 大學城's. Shops: Google Maps searches (2026-12-02: restaurants, breakfast and drinks,
   hair), names, addresses and spots only. Drawn with streetBuilding() and shophouse() (landmarks/21, 22). */
const JINJIMU_BLDGS = [
  { id: "w296986752", lv: 6, roof: "#e6e4de", tin: false, fronts: [[[311.95, 72.27], [295.96, 73.44], [-0.073, -0.997]]], seed: 637, wall: "#cda67c", base: "#6b6661" },
  { id: "w296986753", lv: 6, roof: "#e6e4de", tin: false, fronts: [[[333.24, 70.9], [317.77, 72.02], [-0.072, -0.997]]], seed: 261, wall: "#cda67c", base: "#6b6661" },
  { id: "w296986769", lv: 6, roof: "#c2c0ba", tin: false, fronts: [[[310.3, 38.34], [350.1, 35.2], [0.079, 0.997]], [[350.1, 35.2], [349.18, 22.59], [0.997, -0.073]]], seed: 759, wall: "#cda67c", base: "#6b6661" },
  { id: "w296986939", lv: 6, roof: "#c2c0ba", tin: false, fronts: [[[342.45, 14.83], [339.22, -24.65], [0.997, -0.082]]], seed: 367, wall: "#cda67c", base: "#6b6661" },
  { id: "w296986940", lv: 6, roof: "#c2c0ba", tin: false, fronts: [], seed: 814, wall: "#cda67c", base: "#6b6661" },
  { id: "w296987056", lv: 6, roof: "#c2c0ba", tin: false, fronts: [[[289.81, 39.96], [302.56, 38.92], [0.081, 0.997]]], seed: 707, wall: "#cda67c", base: "#6b6661" },
  { id: "w296987176", lv: 6, roof: "#c2c0ba", tin: false, fronts: [], seed: 965, wall: "#cda67c", base: "#6b6661" },
  { id: "w296987177", lv: 6, roof: "#c2c0ba", tin: false, fronts: [], seed: 861, wall: "#cda67c", base: "#6b6661" },
  { id: "w296987465", lv: 6, roof: "#c2c0ba", tin: false, fronts: [[[315.7, 51.84], [296.38, 52.97], [-0.058, -0.998]], [[296.95, 63.91], [316.26, 62.79], [0.058, 0.998]]], seed: 757, wall: "#cda67c", base: "#6b6661" },
  { id: "w296987466", lv: 6, roof: "#c2c0ba", tin: false, fronts: [[[353.99, 49.01], [334.34, 50.21], [-0.061, -0.998]], [[334.98, 61.86], [354.63, 60.66], [0.061, 0.998]], [[354.63, 60.66], [353.99, 49.01], [0.998, -0.055]]], seed: 667, wall: "#cda67c", base: "#6b6661" },
  { id: "w296987467", lv: 1, roof: "#8d8c88", tin: false, fronts: [], seed: 944, wall: "#ddd6c8" },
  { id: "w296988029", lv: 1, roof: "#8d8c88", tin: false, fronts: [], seed: 542, wall: "#ddd6c8" },
  { id: "w1463719906", lv: 2, roof: "#9a6a45", tin: true, fronts: [[[359.59, 108.46], [359.0, 98.62], [0.998, -0.06]]], seed: 29, wall: "#cda67c", base: "#6b6661" },
  { id: "w1463719907", lv: 6, roof: "#e6e4de", tin: false, fronts: [[[355.87, 68.24], [342.46, 69.66], [-0.105, -0.994]], [[357.72, 86.73], [355.87, 68.24], [0.995, -0.1]]], seed: 860, wall: "#cda67c", base: "#6b6661" }
];
const JINJIMU_UNITS = [   // the shophouses OpenStreetMap leaves out, along the lanes, grown back to their neighbours (推定)
  { ring: [[328.31, 49.92], [328.9, 63.91], [333.89, 63.64], [333.1, 49.65]], front: [0.057, 0.998], fa: [333.89, 63.63], fb: [328.9, 63.91], lv: 3, tile: 1, shop: 6, tag: "北新路184巷", roof: "#c2c0ba", tin: false },
  { ring: [[328.11, 49.94], [323.9, 50.18], [324.71, 64.16], [328.91, 63.91]], front: [0.057, 0.998], fa: [328.9, 63.91], fb: [324.71, 64.15], lv: 5, tile: 2, shop: 5, tag: "北新路184巷", roof: "#a35a46", tin: true },
  { ring: [[319.43, 50.43], [320.21, 64.41], [324.71, 64.15], [323.83, 50.17]], front: [0.057, 0.998], fa: [324.71, 64.15], fb: [320.22, 64.41], lv: 5, tile: 1, shop: 5, tag: "北新路184巷", roof: "#a35a46", tin: true },
  { ring: [[344.79, 109.97], [344.82, 115.99], [358.83, 115.91], [358.79, 109.9]], front: [1.0, -0.005], fa: [358.79, 109.91], fb: [358.82, 115.91], lv: 4, tile: 4, shop: 2, tag: "北新路184巷", roof: "#e6e4de", tin: false },
  { ring: [[377.06, 36.92], [374.83, 40.5], [386.73, 47.9], [388.95, 44.33]], front: [-0.849, -0.529], fa: [377.06, 36.93], fb: [374.84, 40.49], lv: 4, tile: 3, shop: 0, tag: "北新路184巷", roof: "#c2c0ba", tin: false },
  { ring: [[372.45, 44.3], [380.1, 49.07], [380.73, 48.26], [386.4, 48.44], [386.69, 47.97], [374.84, 40.49]], front: [-0.849, -0.529], fa: [374.84, 40.49], fb: [372.46, 44.31], lv: 4, tile: 1, shop: 6, tag: "北新路184巷", roof: "#c2c0ba", tin: false },
  { ring: [[372.69, 49.52], [372.82, 53.73], [386.81, 53.35], [386.7, 49.14]], front: [-1.0, 0.028], fa: [372.69, 49.53], fb: [372.81, 53.73], lv: 4, tile: 5, shop: 3, tag: "北新路184巷", roof: "#c2c0ba", tin: false },
  { ring: [[344.05, 48.76], [358.06, 48.36], [357.97, 45.18], [343.97, 46.06]], front: [1.0, -0.028], fa: [357.94, 44.16], fb: [358.05, 48.36], lv: 5, tile: 3, shop: 0, tag: "北新路184巷", roof: "#c2c0ba", tin: false }
];
LANDMARKS.push(
  { name: '金雞母建築', ids: JINJIMU_BLDGS.map(d => d.id), build: () => JINJIMU_BLDGS.map(streetBuilding), unlisted: true },
  { name: '金雞母店屋', ids: [], build: () => JINJIMU_UNITS.map(shophouse), unlisted: true },
);
// 金雞母's shops for the place list (Google Maps, 2026-12-02; OpenStreetMap's are not used here)
AREA_SHOP_LIST.push(...[
  { name: "五月初。MayFirst Pâtisserie", at: [332.0, 0.6], addr: "北新路184巷174號1樓", kind: "cafe" },
  { name: "淡江府城小吃 小上海香酥雞", at: [355.0, 65.8], addr: "北新路184巷64號", kind: "restaurant" },
  { name: "生活可以輕鬆點", at: [306.0, 134.1], addr: "北新路184巷120號", kind: "restaurant" },
  { name: "藏仁 日式沖繩飯糰", at: [329.2, 5.4], addr: "北新路184巷186號", kind: "restaurant" },
  { name: "樂口越南料理", at: [318.6, -16.8], addr: "北新路184巷192號", kind: "restaurant" },
  { name: "Feather Daily 飛樂日常", at: [373.2, 40.8], addr: "北新路184巷224號", kind: "cafe" },
  { name: "楓幸 FONG SING 淡水北新店", at: [313.5, 41.9], addr: "北新路184巷142弄11號", kind: "cafe" },
  { name: "迴味食光和風食堂", at: [340.8, -18.1], addr: "北新路184巷168號", kind: "restaurant" },
  { name: "豪客健身餐", at: [300.1, 13.6], addr: "北新路184巷212號", kind: "restaurant" },
  { name: "漁巷 生魚片/義大利麵", at: [347.4, 53.4], addr: "北新路184巷142弄6號", kind: "restaurant" },
  { name: "石居石頭火鍋", at: [298.3, -7.9], addr: "北新路184巷218號", kind: "restaurant" },
  { name: "樂之屋", at: [342.2, 37.2], addr: "北新路184巷142弄5號", kind: "restaurant" },
  { name: "糖口", at: [384.9, 45.4], addr: "北新路184巷63號", kind: "cafe" },
  { name: "便當店", at: [332.6, 29.0], addr: "北新路184巷150號", kind: "restaurant" },
  { name: "淡水肉蛋吐司", at: [313.4, 30.4], addr: "北新路184巷156號1樓", kind: "restaurant" },
  { name: "笑麵琥", at: [330.6, 30.5], addr: "北新路184巷152號", kind: "restaurant" },
  { name: "南洋好食", at: [305.7, 128.8], addr: "北新路184巷120號B2樓", kind: "restaurant" },
  { name: "淇媽廚房", at: [302.3, 69.0], addr: "北新路184巷138號", kind: "restaurant" },
  { name: "那間 丼飯咖喱專賣所", at: [356.3, 78.2], addr: "北新路184巷52號", kind: "restaurant" },
  { name: "電車ㄔ漢列車主題咖啡廳", at: [302.5, 101.6], addr: "北新路184巷128號1樓", kind: "cafe" },
  { name: "食食樂健康廚房", at: [341.1, 62.7], addr: "北新路184巷68號", kind: "restaurant" },
  { name: "煎匙早午餐揚州炒飯", at: [331.0, -18.3], addr: "北新路184巷180號", kind: "restaurant" },
  { name: "黔甘麵", at: [305.6, 132.6], addr: "北新路184巷122號1樓", kind: "restaurant" },
  { name: "好客輕麻辣", at: [304.1, -26.9], addr: "北新路184巷264號", kind: "restaurant" },
  { name: "FiFi Natural 義式香草漢堡", at: [339.3, -28.7], addr: "北新路184巷246號1樓", kind: "restaurant" },
  { name: "辻弌", at: [320.9, 1.0], addr: "北新路184巷186號", kind: "restaurant" },
  { name: "喜鵲串烤", at: [342.0, 16.9], addr: "北新路184巷158號", kind: "restaurant" },
  { name: "吮指王 淡水北新店", at: [299.0, -0.1], addr: "北新路184巷216號", kind: "restaurant" },
  { name: "7-ELEVEN 金巧門市", at: [352.2, -31.8], addr: "北新路184巷238號", kind: "convenience" },
  { name: "元氣早餐店", at: [352.3, 53.1], addr: "北新路184巷142弄2號", kind: "restaurant" },
  { name: "苜苜早午餐 Muk Muk Brunch", at: [304.0, 121.5], addr: "北新路184巷124號1樓", kind: "restaurant" },
  { name: "要你好看", at: [333.0, 82.6], addr: "北新路184巷86號", kind: "shop" }
].map(s => ({ ...s, area: '金雞母' })));
