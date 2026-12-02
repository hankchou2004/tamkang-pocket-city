/* ====================== 25: food picks (美食推薦) ======================
   The off-campus areas (大學城, 金雞母, 水源街, 大田寮) show only these shops on the map and in the list (FOOD_PICKS_ONLY);
   the other shops checked on Google Maps stay in landmarks/21-24 for when every shop should show again.
   A pick is a shop that food write-ups about 淡江 name, with what they name it for. Every pick was checked on Google Maps
   on 2026-12-02: still open (not 永久歇業), its address and its spot.
   Sources (names and dishes only, no text or photos taken):
     風傳媒 2026-02-15 https://www.storm.mg/lifestyle/11100313
     輕旅行 2024-10-14 https://travel.yam.com/article/135787
     登峰食品 blog 2024-12-02 https://www.fish-ball.com.tw/post-003/
     Elaine藥師 (2026 menu) https://elainelife.com/tamsui-duck-blood-and-stinky-tofu/
     GOMAJI 2021-03-13 https://www.gomaji.com/blog/%E6%B7%A1%E6%B1%9F%E5%A4%A7%E5%AD%B8%E7%BE%8E%E9%A3%9F/
     ETtoday 2015-05-26 https://travel.ettoday.net/article/511145.htm
     食尚玩家 https://supertaste.tvbs.com.tw/review/322490 and https://supertaste.tvbs.com.tw/food/337241
     Dcard 淡江板 and 美食板 posts (seen only through search summaries; the pages refuse automated reading)
   Named but left out: 小李川菜, 財哥燒臘, 空兩格復古咖啡館 (永久歇業 on Google Maps); 肥龍炸雞, 陳記燒臘, 帥哥鹹水雞, 喳喳小吃,
   高岩日式屋, 吉野烤肉快餐 (not found there any more); 越鄉越式美食館 (moved off 大忠街, out of the areas); shops far
   from the campus (淡水老街, 仁愛街, 淡海路, 新生街, 中山路). */
const FOOD_PICKS_ONLY = true;
const FOOD_PICKS = {
  // 大田寮
  '大吉祥香豆富': '麻辣鴨血臭豆腐、東北麵',
  '手工蒸餃': '煎餃、蒸餃、酸辣湯',
  // 大學城
  '椒麻雞大王': '椒麻雞腿飯',
  '川味串香 麵食館': '串串、酸辣麵、擔擔麵',
  '4F小飯館': '義大利麵',
  '翊芳小館': '雞排飯',
  '淡大老四川牛肉麵': '四川牛肉麵',
  '好吃刈包糯米腸': '刈包',
  '佳佳早餐店': '平價早餐',
  '小品屋': '粉漿蛋餅',
  // 金雞母
  '嗜甜': '生乳酪蛋糕',
  'Buona Pasta 金雞母店': '義大利麵',
  'Otto Pasta 淡水店': '義大利麵、燉飯',
  'FiFi Natural 義式香草漢堡': '漢堡',
  'Horns burger': '洋芋鮪魚蛋堡',
  '南洋好食': '南洋料理',
  // 水源街
  'Buona Pasta 水源店': '義大利麵',
  '禎饌廚房': '歐姆蛋、蛋包飯、炸雞',
  '淡水迦南餐廳': '咖哩飯、紅酒燉牛肉',
};
// the picks not yet in the areas' shop lists (Google Maps, 2026-12-02)
AREA_SHOP_LIST.push(
  { name: '手工蒸餃', at: [33.5, 360.1], addr: '學府路211-9號', kind: 'restaurant', area: '大田寮' },
  { name: '椒麻雞大王', at: [242.0, 178.9], addr: '北新路182巷5弄31號', kind: 'restaurant', area: '大學城' },
  { name: '川味串香 麵食館', at: [300.8, 258.4], addr: '北新路182巷16號', kind: 'restaurant', area: '大學城' },
  { name: '淡大老四川牛肉麵', at: [289.2, 138.5], addr: '北新路182巷5弄3號', kind: 'restaurant', area: '大學城' },
  { name: '好吃刈包糯米腸', at: [287.9, 234.8], addr: '北新路182巷13號', kind: 'restaurant', area: '大學城' },
  { name: '小品屋', at: [301.8, 179.0], addr: '北新路182巷3弄12號', kind: 'restaurant', area: '大學城' },
  { name: '嗜甜', at: [292.8, 42.6], addr: '北新路184巷142弄23號', kind: 'cafe', area: '金雞母' },
  { name: 'Buona Pasta 金雞母店', at: [303.5, 41.8], addr: '北新路184巷142弄21號', kind: 'restaurant', area: '金雞母' },
  { name: 'Otto Pasta 淡水店', at: [306.9, 57.0], addr: '北新路184巷142弄12號', kind: 'restaurant', area: '金雞母' },
  { name: 'Horns burger', at: [333.5, 3.5], addr: '北新路184巷172號1樓', kind: 'restaurant', area: '金雞母' },   // next door to 五月初 (174號): its own spot not read
);
