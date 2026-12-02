/* ====================== District 21: 水源街 (off campus) ======================
   The shophouses lining 水源街二段 outside the library's side gate, and its 74巷 and 92巷 (the 水源街 生活圈, see
   proto/maplibre.js AREAS). Google Street View along the street (viewed only, not stored): an unbroken row of old
   three- to five-storey shophouses, tiled fronts in beige, white and brick, window grilles, a shop on every ground floor
   under a corrugated or canvas awning (blue, grey, red), signboards, roller shutters. OpenStreetMap maps only the eight
   at the street's south-east end (w1287947695..702): the rest are laid along the street every 4-7 m, 12 m deep (9 m on
   the lanes), their widths, heights, colours and shops 推定 (generated once, fixed below); where a lane's row met the street's, the lane's units were dropped (the corner shop faces the street). Each unit's ring starts with
   its street front; front: the way out. */
const SY_UNITS = [
  {ring: [[-73.04, -81.1], [-58.99, -66.72], [-55.41, -70.22], [-69.6, -84.49]], fa: [-58.98, -66.73], fb: [-55.41, -70.22], front: [0.699, 0.715], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#e6e1d6", sign: "#b56b82", awn: null, seen: true, roof: "#e6e4de", tin: false},   // 金亨殿／禎饌：二樓整面玻璃，一樓粉紅招牌
  {ring: [[-69.49, -84.61], [-55.42, -70.21], [-52.4, -73.16], [-66.48, -87.58]], fa: [-55.41, -70.22], fb: [-52.4, -73.16], front: [0.699, 0.715], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#e6e1d6", sign: "#b8473a", awn: null, seen: true, roof: "#e6e4de", tin: false},   // 整面「售 好店面」紅布條，空店
  {ring: [[-66.36, -87.7], [-52.4, -73.16], [-48.83, -76.65], [-63.02, -91.01]], fa: [-52.4, -73.16], fb: [-48.83, -76.65], front: [0.699, 0.715], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#e6e1d6", sign: "#9aa3a6", awn: "#9aa3a6", seen: true, roof: "#e6e4de", tin: false},
  {ring: [[-62.95, -91.08], [-48.84, -76.64], [-45.6, -79.81], [-59.73, -94.26]], fa: [-48.83, -76.65], fb: [-45.61, -79.8], front: [0.699, 0.715], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#ddd2bd", sign: "#4f5559", awn: null, seen: true, roof: "#e6e4de", tin: false},
  {ring: [[-59.57, -94.42], [-45.61, -79.8], [-41.67, -83.65], [-55.83, -98.12]], fa: [-45.61, -79.8], fb: [-41.68, -83.64], front: [0.699, 0.715], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#ddd2bd", sign: "#4f5559", awn: "#7f8a8e", seen: true, roof: "#c2c0ba", tin: false},   // TO.BO 深色招牌
  {ring: [[-55.73, -98.22], [-41.68, -83.64], [-37.38, -87.84], [-51.56, -102.34]], fa: [-41.68, -83.64], fb: [-37.38, -87.84], front: [0.699, 0.715], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#ddd2bd", sign: "#3d3f42", awn: null, seen: true, roof: "#e6e4de", tin: false},   // 深色招牌、鐵捲門
  {ring: [[-51.56, -102.34], [-37.38, -87.84], [-33.09, -92.03], [-47.29, -106.57]], fa: [-37.38, -87.84], fb: [-33.09, -92.03], front: [0.699, 0.715], lv: 3, tile: 0, shop: 3, tag: "水源街二段", wall: "#ddd2bd", sign: "#9aa3a6", awn: "#9aa3a6", seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[-47.12, -106.74], [-33.09, -92.03], [-28.09, -96.92], [-42.5, -111.31]], fa: [-33.09, -92.03], fb: [-28.09, -96.92], front: [0.699, 0.715], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#e6e1d6", sign: "#a8873e", awn: null, seen: true, roof: "#e6e4de", tin: false},
  {ring: [[-42.33, -111.47], [-28.1, -96.91], [-23.8, -101.12], [-38.37, -115.39]], fa: [-28.09, -96.92], fb: [-23.8, -101.12], front: [0.699, 0.715], lv: 5, tile: 0, shop: 3, tag: "水源街二段", wall: "#b07a5c", sign: "#b8473a", awn: "#9aa3a6", seen: true, roof: "#e6e4de", tin: false},   // 蛋白盒子：紅色鐵捲門與紅招牌
  {ring: [[-38.06, -115.7], [-23.81, -101.11], [-20.79, -104.05], [-35.07, -118.67]], fa: [-23.8, -101.12], fb: [-20.79, -104.05], front: [0.699, 0.715], lv: 5, tile: 0, shop: 3, tag: "水源街二段", wall: "#b07a5c", sign: "#b8473a", awn: null, seen: true, roof: "#e6e4de", tin: false},
  {ring: [[-34.44, -119.28], [-20.65, -104.18], [-16.59, -107.89], [-30.34, -122.98]], fa: [-20.65, -104.18], fb: [-16.59, -107.89], front: [0.674, 0.739], lv: 5, tile: 0, shop: 0, tag: "水源街二段", wall: "#b07a5c", sign: "#3f6f5a", awn: null, seen: true, roof: "#e6e4de", tin: false},   // 綠色招牌
  {ring: [[-28.26, -124.6], [-16.17, -108.24], [-11.33, -111.81], [-23.52, -128.31]], fa: [-16.16, -108.24], fb: [-11.34, -111.81], front: [0.594, 0.804], lv: 5, tile: 0, shop: 3, tag: "水源街二段", wall: "#b07a5c", sign: "#8a4a5a", awn: "#9aa3a6", seen: true, roof: "#9a6a45", tin: true},   // 菜單看板
  {ring: [[-23.33, -128.45], [-11.34, -111.81], [-5.71, -115.97], [-18.2, -132.46]], fa: [-11.34, -111.81], fb: [-5.71, -115.97], front: [0.594, 0.804], lv: 5, tile: 0, shop: 0, tag: "水源街二段", wall: "#b07a5c", sign: "#3e5f8a", awn: null, seen: true, roof: "#c2c0ba", tin: false},   // AVA 撞球（藍、橘招牌）
  {ring: [[-18.01, -132.61], [-5.72, -115.96], [-0.88, -119.54], [-13.62, -136.04]], fa: [-5.71, -115.97], fb: [-0.88, -119.54], front: [0.594, 0.804], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#e6e1d6", sign: "#3e5f8a", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[-0.97, -119.64], [2.32, -122.27], [-9.95, -138.9], [-13.28, -136.31]], fa: [-1.03, -119.74], fb: [2.35, -122.23], front: [0.594, 0.804], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#b5b2aa", sign: "#2f5f9a", awn: null, seen: true, roof: "#c2c0ba", tin: false},   // 藍色維修中心招牌
  {ring: [[6.9, -125.92], [10.2, -128.55], [-2.37, -144.83], [-5.69, -142.23]], fa: [6.89, -125.96], fb: [10.21, -128.53], front: [0.611, 0.791], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#e6e1d6", sign: "#3f6f5a", awn: "#3f6f5a", seen: true, roof: "#e6e4de", tin: false},   // 麥味登：綠色雨棚
  {ring: [[10.21, -128.56], [15.71, -132.84], [3.91, -147.32], [1.31, -147.71], [-1.82, -145.26]], fa: [10.21, -128.53], fb: [15.75, -132.81], front: [0.611, 0.791], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#e6e1d6", sign: "#a9573f", awn: null, seen: true, roof: "#9a6a45", tin: true},
  {ring: [[15.71, -132.84], [19.75, -135.82], [11.74, -146.17], [4.58, -147.26]], fa: [15.75, -132.81], fb: [19.71, -135.87], front: [0.611, 0.791], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#b5b2aa", sign: "#9aa3a6", awn: "#9aa3a6", seen: true, roof: "#a35a46", tin: true},   // 舊磁磚、冷氣機、鐵捲門
  {ring: [[19.75, -135.82], [23.77, -138.79], [16.64, -148.02], [14.94, -146.73], [11.74, -146.17]], fa: [19.87, -135.67], fb: [23.83, -138.72], front: [0.611, 0.791], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#b5b2aa", sign: "#9aa3a6", awn: null, seen: true, roof: "#e6e4de", tin: false},
  {ring: [[23.76, -138.79], [27.4, -141.46], [20.2, -150.77], [16.64, -148.02]], fa: [23.83, -138.72], fb: [27.39, -141.48], front: [0.611, 0.791], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#b5b2aa", sign: "#9aa3a6", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[33.53, -159.5], [29.55, -156.92], [36.53, -147.59], [39.88, -149.71]], fa: [34.05, -145.84], fb: [39.92, -149.65], front: [0.544, 0.839], lv: 3, tile: 0, shop: 3, tag: "水源街二段", wall: "#b5b2aa", sign: "#6b6f73", awn: null, seen: true, roof: "#8d8c88", tin: false},
  {ring: [[39.87, -149.71], [43.44, -151.97], [36.52, -162.63], [35.39, -160.72], [33.53, -159.5]], fa: [39.92, -149.65], fb: [43.44, -151.94], front: [0.544, 0.839], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#b5b2aa", sign: "#9aa3a6", awn: null, seen: true, roof: "#e6e4de", tin: false},
  {ring: [[43.43, -151.96], [47.24, -154.38], [37.95, -168.72], [36.56, -162.69]], fa: [43.44, -151.94], fb: [47.22, -154.39], front: [0.544, 0.839], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#d9b9ad", sign: "#c9c3b5", awn: null, seen: true, roof: "#e6e4de", tin: false},   // 粉白磁磚、鐵捲門
  {ring: [[47.24, -154.37], [51.89, -157.32], [41.11, -173.94], [38.21, -170.77], [38.02, -169.03]], fa: [47.36, -154.18], fb: [51.97, -157.17], front: [0.544, 0.839], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#d9b9ad", sign: "#a8873e", awn: "#9aa3a6", seen: true, roof: "#e6e4de", tin: false},
  {ring: [[41.19, -174.03], [51.97, -157.17], [57.02, -160.45], [45.15, -178.75]], fa: [51.97, -157.17], fb: [57.01, -160.44], front: [0.544, 0.839], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#e6e1d6", sign: "#84505c", awn: null, seen: true, roof: "#e6e4de", tin: false},
  {ring: [[45.3, -178.92], [57.01, -160.44], [62.88, -164.25], [50.68, -182.57]], fa: [57.01, -160.44], fb: [62.88, -164.25], front: [0.544, 0.839], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#e6e1d6", sign: "#c9c3b5", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[55.55, -185.73], [50.9, -182.7], [62.87, -164.25], [67.91, -167.52]], fa: [62.88, -164.25], fb: [67.91, -167.52], front: [0.544, 0.839], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#8c7f74", sign: "#3f8a5a", awn: "#3f8a5a", seen: true, roof: "#e6e4de", tin: false},   // 全家便利商店（綠藍色帶）
  {ring: [[55.94, -185.99], [67.9, -167.51], [71.44, -169.81], [59.75, -187.84], [59.12, -188.05]], fa: [67.91, -167.52], fb: [71.43, -169.8], front: [0.544, 0.839], lv: 4, tile: 0, shop: 3, tag: "水源街二段", wall: "#8c7f74", sign: "#9aa3a6", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[60.79, -187.49], [65.34, -180.48], [64.9, -179.86], [71.43, -169.8], [77.3, -173.61], [69.01, -186.39]], fa: [71.43, -169.8], fb: [77.3, -173.61], front: [0.544, 0.839], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#d6c3a3", sign: "#a9573f", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[77.3, -173.61], [81.33, -176.23], [78.99, -183.9], [76.28, -188.09], [69.01, -186.39]], fa: [77.30, -173.61], fb: [83.18, -177.43], front: [0.544, 0.839], lv: 5, tile: 0, shop: 3, tag: "水源街二段", wall: "#d6c3a3", sign: "#9aa3a6", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[92.08, -184.01], [95.44, -186.56], [87.65, -196.81], [87.8, -195.84], [86.94, -195.19], [89.2, -187.81]], fa: [92.09, -184.02], fb: [95.43, -186.56], front: [0.605, 0.796], lv: 5, tile: 0, shop: 0, tag: "水源街二段", wall: "#d6c3a3", sign: "#c9c3b5", awn: "#4a6f9c", seen: true, roof: "#c2c0ba", tin: false},   // 藍色雨棚
  {ring: [[86.59, -200.29], [88.17, -196.11], [95.43, -186.56], [100.22, -190.19], [92.95, -199.74], [92.06, -199.17]], fa: [95.43, -186.56], fb: [100.21, -190.19], front: [0.605, 0.796], lv: 4, tile: 0, shop: 0, tag: "水源街二段", wall: "#d6c3a3", sign: "#a8873e", awn: null, seen: true, roof: "#c2c0ba", tin: false},
  {ring: [[36.72, -163.4], [38.03, -169.81], [26.21, -161.39], [28.9, -157.78]], fa: [28.91, -157.79], fb: [26.28, -161.44], front: [-0.812, 0.584], lv: 3, tile: 5, shop: 1, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[38.04, -169.89], [38.21, -170.77], [30.24, -169.48], [23.69, -164.76], [26.21, -161.39]], fa: [26.07, -161.30], fb: [23.62, -164.71], front: [-0.812, 0.584], lv: 4, tile: 4, shop: 1, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[28.94, -169.26], [37.42, -170.66], [24.42, -176.0], [22.74, -171.83]], fa: [22.74, -171.83], fb: [24.45, -175.99], front: [-0.925, -0.381], lv: 4, tile: 4, shop: 2, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[38.12, -170.77], [41.94, -175.29], [26.67, -181.57], [24.44, -176.05]], fa: [24.22, -176.08], fb: [26.51, -181.63], front: [-0.925, -0.381], lv: 4, tile: 2, shop: 1, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[42.06, -175.49], [46.57, -180.95], [29.29, -188.05], [26.68, -181.59]], fa: [26.51, -181.63], fb: [29.17, -188.10], front: [-0.925, -0.381], lv: 4, tile: 4, shop: 5, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[46.57, -180.95], [48.39, -182.85], [50.12, -187.06], [31.92, -194.55], [29.29, -188.05]], fa: [29.17, -188.10], fb: [31.84, -194.58], front: [-0.925, -0.381], lv: 5, tile: 0, shop: 3, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[52.25, -192.23], [54.67, -197.27], [37.1, -206.09], [34.48, -200.73]], fa: [34.44, -200.75], fb: [37.03, -206.17], front: [-0.902, -0.431], lv: 4, tile: 3, shop: 3, tag: "74巷", roof: "#a35a46", tin: true},
  {ring: [[37.12, -206.12], [54.66, -197.74], [55.2, -203.58], [39.53, -211.07]], fa: [37.03, -206.17], fb: [39.40, -211.13], front: [-0.902, -0.431], lv: 3, tile: 3, shop: 5, tag: "74巷", roof: "#9a6a45", tin: true},
  {ring: [[39.53, -211.07], [55.21, -203.58], [55.57, -209.24], [47.85, -213.19], [41.94, -216.01]], fa: [39.40, -211.13], fb: [41.77, -216.09], front: [-0.902, -0.431], lv: 3, tile: 1, shop: 0, tag: "74巷", roof: "#9a6a45", tin: true},
  {ring: [[41.94, -216.0], [55.62, -209.46], [55.88, -214.35], [43.92, -220.06]], fa: [41.99, -215.98], fb: [43.92, -220.05], front: [-0.902, -0.431], lv: 4, tile: 1, shop: 0, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[43.92, -220.06], [55.88, -214.49], [56.71, -219.26], [46.1, -224.52]], fa: [43.92, -220.05], fb: [46.08, -224.56], front: [-0.902, -0.431], lv: 4, tile: 0, shop: 0, tag: "74巷", roof: "#9a6a45", tin: true},
  {ring: [[46.11, -224.54], [56.69, -219.48], [56.25, -224.36], [47.95, -228.32]], fa: [46.08, -224.56], fb: [47.89, -228.35], front: [-0.902, -0.431], lv: 4, tile: 1, shop: 4, tag: "74巷", roof: "#9a6a45", tin: true},
  {ring: [[47.95, -228.32], [56.26, -224.36], [57.08, -228.62], [49.8, -232.1]], fa: [47.89, -228.35], fb: [49.70, -232.14], front: [-0.902, -0.431], lv: 4, tile: 4, shop: 0, tag: "74巷", roof: "#9a6a45", tin: true},
  {ring: [[57.09, -228.62], [59.18, -232.28], [51.64, -235.87], [49.8, -232.1]], fa: [49.70, -232.14], fb: [51.50, -235.93], front: [-0.902, -0.431], lv: 3, tile: 4, shop: 3, tag: "74巷", roof: "#9a6a45", tin: true},
  {ring: [[59.22, -232.34], [61.38, -234.26], [60.45, -236.65], [53.61, -239.91], [51.65, -235.89]], fa: [51.50, -235.93], fb: [53.44, -239.99], front: [-0.902, -0.431], lv: 5, tile: 2, shop: 2, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[11.97, -146.21], [19.76, -151.82], [16.77, -155.83], [4.79, -147.23]], fa: [19.76, -151.83], fb: [16.84, -155.89], front: [0.812, -0.584], lv: 3, tile: 1, shop: 0, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[4.11, -147.33], [16.73, -155.88], [12.58, -161.44], [3.6, -154.99], [5.32, -150.9], [1.31, -147.71]], fa: [16.84, -155.89], fb: [12.75, -161.57], front: [0.812, -0.584], lv: 4, tile: 5, shop: 2, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[1.58, -159.55], [11.89, -162.99], [10.04, -167.74], [10.08, -168.16], [-0.6, -164.5]], fa: [11.77, -162.95], fb: [10.03, -168.17], front: [0.949, -0.316], lv: 5, tile: 1, shop: 4, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[10.83, -171.44], [12.4, -175.33], [2.61, -179.37], [0.92, -175.51]], fa: [10.80, -171.45], fb: [12.40, -175.33], front: [0.925, 0.381], lv: 3, tile: 4, shop: 2, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[12.41, -175.34], [14.09, -179.5], [4.42, -183.49], [2.64, -179.44]], fa: [12.40, -175.33], fb: [14.11, -179.49], front: [0.925, 0.381], lv: 5, tile: 4, shop: 0, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[14.11, -179.56], [16.3, -185.0], [6.64, -188.57], [4.56, -183.83]], fa: [14.11, -179.49], fb: [16.39, -185.04], front: [0.925, 0.381], lv: 4, tile: 5, shop: 6, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[16.33, -185.06], [17.91, -188.96], [8.51, -192.84], [6.82, -188.97]], fa: [16.39, -185.04], fb: [17.99, -188.92], front: [0.925, 0.381], lv: 5, tile: 2, shop: 4, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[17.92, -188.99], [19.77, -193.58], [10.46, -197.29], [8.59, -193.02]], fa: [17.99, -188.92], fb: [19.90, -193.55], front: [0.925, 0.381], lv: 3, tile: 2, shop: 6, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[19.78, -193.6], [21.47, -197.77], [12.33, -201.55], [10.51, -197.41]], fa: [19.90, -193.55], fb: [21.61, -197.71], front: [0.925, 0.381], lv: 4, tile: 4, shop: 6, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[21.49, -197.83], [23.71, -203.34], [14.74, -207.04], [12.47, -201.88]], fa: [21.61, -197.71], fb: [23.89, -203.26], front: [0.925, 0.381], lv: 4, tile: 5, shop: 1, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[23.81, -203.57], [26.39, -208.97], [17.4, -213.12], [15.01, -207.68]], fa: [23.99, -203.49], fb: [26.54, -208.92], front: [0.906, 0.424], lv: 3, tile: 1, shop: 6, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[26.41, -209.02], [28.83, -213.96], [19.68, -218.34], [17.47, -213.28]], fa: [26.56, -208.95], fb: [28.93, -213.91], front: [0.902, 0.431], lv: 5, tile: 1, shop: 1, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[28.83, -213.98], [31.42, -219.29], [21.9, -223.41], [19.73, -218.44]], fa: [28.93, -213.91], fb: [31.51, -219.33], front: [0.902, 0.431], lv: 4, tile: 2, shop: 5, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[31.46, -219.35], [33.3, -223.13], [23.78, -227.69], [22.09, -223.82]], fa: [31.51, -219.33], fb: [33.32, -223.12], front: [0.902, 0.431], lv: 3, tile: 2, shop: 3, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[33.31, -223.16], [35.49, -227.62], [25.78, -232.26], [23.85, -227.86]], fa: [33.32, -223.12], fb: [35.48, -227.63], front: [0.902, 0.431], lv: 3, tile: 5, shop: 4, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[35.49, -227.62], [37.68, -232.11], [27.79, -236.84], [25.78, -232.26]], fa: [35.48, -227.63], fb: [37.63, -232.14], front: [0.902, 0.431], lv: 4, tile: 5, shop: 2, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[37.68, -232.11], [39.87, -236.59], [29.38, -241.48], [27.79, -236.84]], fa: [37.85, -232.03], fb: [40.00, -236.54], front: [0.902, 0.431], lv: 3, tile: 1, shop: 0, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[29.05, -241.77], [39.87, -236.6], [41.85, -240.66], [23.66, -249.33], [22.7, -247.31]], fa: [40.00, -236.54], fb: [41.94, -240.61], front: [0.902, 0.431], lv: 4, tile: 1, shop: 2, tag: "74巷", roof: "#c2c0ba", tin: false},
  {ring: [[23.67, -249.33], [41.85, -240.66], [43.83, -244.7], [25.62, -253.41]], fa: [41.94, -240.61], fb: [43.88, -244.67], front: [0.902, 0.431], lv: 4, tile: 4, shop: 4, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[26.22, -254.6], [43.94, -244.94], [45.27, -247.66], [38.8, -250.77], [38.17, -249.81], [26.62, -255.36]], fa: [44.00, -244.91], fb: [46.01, -248.60], front: [0.878, 0.479], lv: 4, tile: 5, shop: 2, tag: "74巷", roof: "#e6e4de", tin: false},
  {ring: [[91.76, -217.78], [90.92, -223.25], [92.58, -225.34], [78.97, -221.29], [81.01, -214.59]], fa: [80.97, -214.58], fb: [78.98, -221.29], front: [-0.958, 0.285], lv: 4, tile: 3, shop: 3, tag: "92巷", roof: "#8d8c88", tin: false},
  {ring: [[79.01, -240.94], [86.93, -250.87], [70.57, -243.85], [72.74, -238.25]], fa: [72.81, -238.28], fb: [70.45, -243.80], front: [-0.919, 0.394], lv: 4, tile: 3, shop: 5, tag: "92巷", roof: "#c2c0ba", tin: false},
  {ring: [[86.39, -255.66], [84.07, -259.13], [81.6, -256.22], [76.7, -255.2], [67.44, -249.0], [68.49, -248.22], [69.35, -246.96], [70.19, -244.82]], fa: [70.59, -245.09], fb: [67.81, -249.25], front: [-0.831, 0.556], lv: 3, tile: 4, shop: 4, tag: "92巷", roof: "#e6e4de", tin: false},
  {ring: [[57.23, -188.68], [58.81, -188.15], [76.12, -193.31], [74.66, -198.08], [56.11, -192.44]], fa: [76.18, -193.33], fb: [74.76, -198.13], front: [0.958, -0.285], lv: 3, tile: 2, shop: 4, tag: "92巷", roof: "#c2c0ba", tin: false},
  {ring: [[54.79, -196.89], [56.08, -192.57], [74.66, -198.1], [73.34, -202.4]], fa: [74.76, -198.13], fb: [73.47, -202.44], front: [0.958, -0.285], lv: 4, tile: 2, shop: 2, tag: "92巷", roof: "#c2c0ba", tin: false},
  {ring: [[73.33, -202.44], [71.59, -208.14], [55.19, -203.27], [54.68, -197.22]], fa: [73.47, -202.44], fb: [71.76, -208.19], front: [0.958, -0.285], lv: 4, tile: 1, shop: 0, tag: "92巷", roof: "#a35a46", tin: true},
  {ring: [[71.58, -208.17], [69.56, -214.79], [55.89, -210.5], [55.21, -203.52]], fa: [71.53, -208.12], fb: [69.53, -214.83], front: [0.958, -0.285], lv: 4, tile: 3, shop: 5, tag: "92巷", roof: "#e6e4de", tin: false},
  {ring: [[69.55, -214.83], [67.79, -220.57], [56.46, -217.21], [55.89, -210.76]], fa: [69.53, -214.83], fb: [67.82, -220.58], front: [0.958, -0.285], lv: 4, tile: 3, shop: 6, tag: "92巷", roof: "#c2c0ba", tin: false},
  {ring: [[56.51, -221.49], [65.97, -225.55], [64.35, -229.75], [56.67, -226.47]], fa: [66.11, -225.61], fb: [64.33, -229.74], front: [0.919, -0.394], lv: 4, tile: 1, shop: 4, tag: "92巷", roof: "#8d8c88", tin: false},
  {ring: [[108.42, -237.62], [127.0, -223.45], [134.05, -233.05], [116.41, -247.53]], fa: [127.0, -223.46], fb: [134.05, -233.05], front: [0.806, 0.592], lv: 4, tile: 0, shop: 0, tag: "水源街二段", id: "w1287947695", wall: "#d6c3a3", sign: "#2f2f31", awn: null, seen: true, roof: "#c2c0ba", tin: false},   // 「秘」黑色招牌
  {ring: [[101.15, -227.14], [118.96, -213.08], [125.61, -221.53], [107.79, -235.59]], fa: [118.96, -213.09], fb: [125.6, -221.53], front: [0.786, 0.618], lv: 4, tile: 0, shop: 0, tag: "水源街二段", id: "w1287947696", wall: "#d6c3a3", sign: "#c94f32", awn: null, seen: true, roof: "#c2c0ba", tin: false},   // 蝦皮店到店（橘紅）
  {ring: [[91.18, -218.19], [93.84, -215.69], [93.74, -215.16], [110.07, -200.4], [117.57, -208.69], [102.54, -222.29], [101.97, -222.06], [97.84, -225.6]], fa: [110.07, -200.41], fb: [117.56, -208.69], front: [0.742, 0.671], lv: 5, tile: 0, shop: 0, tag: "水源街二段", id: "w1287947697", wall: "#b5b2aa", sign: "#9aa3a6", awn: "#9aa3a6", seen: true, roof: "#e6e4de", tin: false},
  {ring: [[84.72, -208.04], [101.57, -192.57], [108.07, -199.68], [91.22, -215.14]], fa: [101.57, -192.57], fb: [108.06, -199.68], front: [0.739, 0.674], lv: 5, tile: 0, shop: 0, tag: "水源街二段", id: "w1287947698", wall: "#b07a5c", sign: "#9aa3a6", awn: "#4a6f9c", seen: true, roof: "#c2c0ba", tin: false},   // 磚色、鐵窗，藍色雨棚
  {ring: [[133.56, -256.8], [135.12, -255.57], [135.03, -255.04], [147.34, -245.48], [156.0, -256.69], [142.54, -266.79]], fa: [147.34, -245.48], fb: [156.0, -256.69], front: [0.791, 0.611], lv: 3, tile: 0, shop: 3, tag: "水源街二段", id: "w1287947699", wall: "#c9b4a6", sign: "#b8473a", awn: null, seen: true, roof: "#e6e4de", tin: false},   // 紅框白牆
  {ring: [[157.88, -256.59], [162.67, -262.49], [157.33, -266.59], [149.46, -273.01], [148.35, -271.69], [147.52, -272.33], [143.7, -268.09]], fa: [157.88, -256.59], fb: [162.75, -262.59], front: [0.776, 0.63], lv: 3, tile: 0, shop: 3, tag: "水源街二段", id: "w1287947700", wall: "#ddd2bd", sign: "#9aa3a6", awn: null, seen: true, roof: "#a35a46", tin: true},
  {ring: [[126.26, -248.68], [140.38, -237.0], [146.65, -244.56], [142.97, -247.01], [143.08, -247.53], [132.85, -256.01]], fa: [140.38, -237.0], fb: [146.65, -244.56], front: [0.77, 0.638], lv: 3, tile: 0, shop: 3, tag: "水源街二段", id: "w1287947701", wall: "#c9b4a6", sign: "#3a3a3c", awn: "#c9877a", seen: true, roof: "#c2c0ba", tin: false},   // 黑招牌、粉紅雨棚
];
const SY_TILE = ['#d9cfc0', '#c9b9a5', '#e3ddd2', '#b9a48f', '#d5d2cb', '#c7b08f'];
const SY_SIGN = ['#a9573f', '#3f6f5a', '#3e5f8a', '#a8873e', '#84505c', '#5b7a3a', '#c9c3b5'];
function shophouse(u) {   // fa, fb: its street front's corners (ring: the whole plot, back to the next row)
  const ring = ccw(u.ring), F = 3.1, G = 3.4, h = G + (u.lv - 1) * F, [a, b] = u.fa ? [u.fa, u.fb] : u.ring, n = u.front;
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / w, (b[1] - a[1]) / w];
  const P = (s, o, z) => [a[0] + t[0] * s + n[0] * o, a[1] + t[1] * s + n[1] * o, z];
  const sign = u.sign || SY_SIGN[u.shop], tile = u.wall || SY_TILE[u.tile];   // seen: matched to Street View (its colours, height, shop)
  return obj(ring, h + 2.6, () => {
    let s = block(ring, 0, G, { facade: 'plain', wall: '#cfcac0', top: '#bdb8ae', shop: 'none' }).draw();
    s += block(ring, G, h, { facade: 'apartment', wall: tile, top: u.roof || '#b9b5ad', shop: 'none', floor: F, bay: 2.2, glass: ['#55626a', '#5f6b72'], frame: '#8a8d8c' }).draw();
    const open = u.seen ? u.shop === 0 : u.shop % 3 !== 0;                                                                   // open (lit, glazed) or shuttered
    s += shape([P(.3, .03, 0), P(w - .3, .03, 0), P(w - .3, .03, 2.7), P(.3, .03, 2.7)], open ? '#4b4f52' : '#8e9396', .2);
    if (open) s += shape([P(.6, .04, .3), P(w - .6, .04, .3), P(w - .6, .04, 2.5), P(.6, .04, 2.5)], 'rgba(255,226,170,0.55)', .1);   // the lit inside
    else for (let z = .25; z < 2.7; z += .28) s += shape([P(.3, .04, z), P(w - .3, .04, z), P(w - .3, .04, z + .05), P(.3, .04, z + .05)], '#7c8184', 0);
    s += shape([P(.1, .05, 2.75), P(w - .1, .05, 2.75), P(w - .1, .05, 3.35), P(.1, .05, 3.35)], sign, .15);   // the signboard
    const awn = u.seen ? u.awn : u.shop % 2 ? '#9aa3a6' : mix(sign, '#9aa3a6', .35);                // the awning, sloping out over the walk (none on some)
    if (awn) s += shape([P(0, 0, 3.4), P(w, 0, 3.4), P(w, 1.7, 2.85), P(0, 1.7, 2.85)], awn, .25);
    if (u.tin) s += solid(ccw(toward(avg(ring), ring, .8)), h, h + 2.3, mix(u.roof, '#d9d6cf', .35), u.roof);   // the tin shed on its roof, the colour seen from above
    else if (u.roof === undefined && u.lv >= 4 && u.tile % 2) s += solid(ccw([P(w * .15, -3, 0), P(w * .85, -3, 0), P(w * .85, -9, 0), P(w * .15, -9, 0)].map(q => q.slice(0, 2))), h, h + 2.3, '#a9b4b8', '#8fa0a8');   // a tin rooftop shed on some
    return s;
  });
}
LANDMARKS.push({ name: '水源街店屋', ids: [...SY_UNITS.filter(u => u.id).map(u => u.id), 'w1287947702'],   // w1287947702 lies inside w1287947695 in OSM: drawn as one
  build: () => SY_UNITS.map(shophouse), unlisted: true });

// 水源街's shops for the place list (proto/maplibre.js: they stand in for OpenStreetMap's there, which were few and out of
// date). From Google Maps searches (2026-12-01: restaurants, breakfast and drinks, snacks, convenience stores, copy shops,
// hair), names and addresses only, each at the spot Google gives it; two at one door (an upper floor) set a little apart.
// Shops change often: what is listed is what was open then.
AREA_SHOP_LIST.push(...[   // the ones on 水源街二段 itself set at the front of the shophouse they face (by Street View); 全家 seen on Street View
  {name: "禎饌廚房", at: [-42.8, -80.9], addr: "水源街二段40號1樓", kind: "restaurant"},
  {name: "Buona Pasta 水源店", at: [44.5, -220.3], addr: "水源街二段74巷25號", kind: "restaurant"},
  {name: "金亨殿韓國料理 淡大店", at: [-41.8, -81.8], addr: "水源街二段40號2樓", kind: "restaurant"},
  {name: "初米小路", at: [37.8, -161.1], addr: "水源街二段74巷3號1樓", kind: "restaurant"},
  {name: "鳩BAR", at: [1.5, -119.8], addr: "水源街二段56號2樓", kind: "restaurant"},
  {name: "嗨燙麻辣燙", at: [-0.8, -126.1], addr: "水源街二段", kind: "restaurant"},
  {name: "每粥一鍋", at: [105.7, -195.3], addr: "水源街二段94號", kind: "restaurant"},
  {name: "漁川食堂", at: [33.2, -239.2], addr: "水源街二段74巷20號", kind: "restaurant"},
  {name: "章愛家", at: [27.5, -210.4], addr: "水源街二段74巷14號1樓", kind: "restaurant"},
  {name: "鮮富洋食館 PASTA", at: [161.2, -258.8], addr: "水源街二段118號", kind: "restaurant"},
  {name: "一平拉麵", at: [-80.0, -67.9], addr: "水源街二段30號", kind: "restaurant"},
  {name: "伍蝶", at: [66.0, -164.9], addr: "水源街二段82號", kind: "restaurant"},
  {name: "大食怪", at: [38.7, -194.1], addr: "水源街二段74巷7號", kind: "restaurant"},
  {name: "旭拉麵 雞白湯專賣所", at: [-29.8, -93.6], addr: "水源街二段48號", kind: "restaurant"},
  {name: "港弄腸粉", at: [26.1, -144.0], addr: "水源街二段74巷72號", kind: "restaurant"},
  {name: "極簡主義", at: [11.5, -185.3], addr: "水源街二段74巷2號1樓", kind: "restaurant"},
  {name: "淡水迦南餐廳", at: [80.3, -247.5], addr: "水源街二段92巷5弄6號B1", kind: "restaurant"},
  {name: "徐淮米線館", at: [-50.9, -106.9], addr: "水源街二段46號", kind: "restaurant"},
  {name: "上海湯包", at: [19.4, -151.1], addr: "水源街二段74巷72號", kind: "restaurant"},
  {name: "豐碩餐廚", at: [26.5, -139.0], addr: "水源街二段72號", kind: "restaurant"},
  {name: "宵夜500", at: [36.0, -196.6], addr: "水源街二段74巷13號", kind: "restaurant"},
  {name: "讚牛排 淡水", at: [114.7, -203.7], addr: "水源街二段96號", kind: "restaurant"},
  {name: "吉賣煎餃", at: [56.7, -224.9], addr: "水源街二段92巷10號", kind: "restaurant"},
  {name: "Test No.100", at: [115.6, -204.8], addr: "水源街二段100號1樓", kind: "restaurant"},
  {name: "小喫貨", at: [-40.8, -82.8], addr: "水源街二段42號", kind: "restaurant"},
  {name: "味緣", at: [144.4, -240.0], addr: "水源街二段112號", kind: "restaurant"},
  {name: "Arirang 韓式料理 淡大店", at: [27.6, -139.8], addr: "水源街二段72-6號", kind: "restaurant"},
  {name: "清水早餐店", at: [170.0, -275.1], addr: "水源街二段126號", kind: "restaurant"},
  {name: "早點見面豆漿", at: [-7.8, -112.9], addr: "水源街二段54號", kind: "restaurant"},
  {name: "夏日午後", at: [2.6, -120.7], addr: "水源街二段56-1號", kind: "cafe"},
  {name: "小蝸牛早午餐", at: [12.1, -165.4], addr: "水源街二段92巷6號", kind: "restaurant"},
  {name: "哦嗨喲布朗趣 Brunch 淡大店", at: [16.8, -182.5], addr: "水源街二段74巷4號", kind: "restaurant"},
  {name: "喔嗨喲早餐", at: [171.0, -275.4], addr: "水源街二段124號", kind: "restaurant"},
  {name: "小滿意早餐店", at: [22.7, -136.0], addr: "水源街二段70號", kind: "restaurant"},
  {name: "麥味登 淡水淡大店", at: [9.6, -125.9], addr: "水源街二段56號", kind: "restaurant"},
  {name: "葉子咖啡 舒芙蕾鬆餅", at: [38.6, -208.4], addr: "水源街二段74巷19號", kind: "cafe"},
  {name: "滷味王", at: [131.5, -227.5], addr: "水源街二段108號", kind: "restaurant"},
  {name: "蒜味香雞排", at: [72.5, -207.4], addr: "水源街二段92巷16-12號", kind: "restaurant"},
  {name: "明記大塊雞排", at: [145.3, -241.1], addr: "水源街二段114號1樓", kind: "restaurant"},
  {name: "七嘴八舌韓風滷味", at: [13.1, -186.5], addr: "水源街二段74巷2號", kind: "restaurant"},
  {name: "碳烤王", at: [106.6, -196.4], addr: "水源街二段94號", kind: "restaurant"},
  {name: "天魁影印店", at: [10.7, -126.8], addr: "水源街二段58號", kind: "shop"},
  {name: "1Plus 細緻沙龍", at: [55.1, -157.8], addr: "水源街二段80號", kind: "shop"},
  {name: "7-ELEVEN 鑫鑫門市", at: [37.8, -146.5], addr: "水源街二段76號", kind: "convenience"},
  {name: "7-ELEVEN 淡欣門市", at: [123.2, -216.6], addr: "水源街二段104號", kind: "convenience"},
  {name: "蝦皮店到店 淡水水源智取店", at: [124.1, -217.7], addr: "水源街二段108號", kind: "parcel_locker"},
  {name: "全家便利商店", at: [66.0, -164.9], addr: "水源街二段86號（街景）", kind: "convenience"},
].map(s => ({ ...s, area: '水源街' })));
