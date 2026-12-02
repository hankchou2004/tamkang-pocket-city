# AGENTS.md

給 AI 寫程式助理（Claude Code、Codex、Cursor、Copilot 等）的專案說明。人類協作者請看 [README.md](README.md) 和 [CONTRIBUTING.md](CONTRIBUTING.md)，細節以那兩份為準。

## 專案是什麼

淡江大學淡水校園的手繪風立體地圖，是一個靜態網頁，沒有後端也沒有套件安裝。底圖是 MapLibre GL JS 加 OpenFreeMap 向量圖磚，校園建築由 three.js 在 MapLibre 的自訂圖層裡畫出。原始碼在 `proto/`，網站首頁就是它。

- **3D**（預設）：自由移動、旋轉、傾斜；點建築飛到正面；不顯示名稱。
- **2D**：正上方俯視；顯示路名與校內圖標，點圖標或建築移過去並顯示全名。
- **步行**（只在本機開發頁，右下人形按鈕）：眼睛高度約 1.6 公尺的第一人稱視角；拖曳看四周，左下搖桿或 W A S D 走路（Shift 加速），建築會擋住（`WALK_SOLID` 可指定有穿堂的建築一樓實心部分）。

## 語言

- 回覆使用者、提交訊息、Field notes、文件：**繁體中文**。
- 程式註解：英文或中文都可以，同一個檔案內統一。

## 指令

```
python tools/build.py                          # 產生 _site/index.html（也在 _site/proto/maplibre.html）
python -m http.server 8000 -d _site            # 預覽 http://localhost:8000/
python tools/build.py --check <x>,<y>          # 六個方向加正上方，白天與夜晚：shots/check.png、shots/check-night.png
python tools/list_famous.py                    # 列出地標用到的建築編號與名稱
python tools/district_viz.py <x> <y> <半徑> out.svg   # 畫出一帶的輪廓與編號
python tools/fetch_icons.py                    # 重新抓 2D 圖標到 work/icons.json
python tools/bus_routes.py                     # 重新抓 756、紅27、紅28 公車路線到 work/bus_routes.json（開發頁「公車路線」）
```

- **環境需求**：建置只要 Python 3.9 以上。截圖要 Node 22 以上和 Chrome，找不到 Chrome 時設定環境變數 `CHROME`。
- **Windows**：輸出中文前先設 `PYTHONUTF8=1`。
- **網址參數**：`?at=…&wx=clear|drizzle|rain|fog` 可以固定時間與天氣，用來檢查夜景與雨天。

## 結構

- `proto/maplibre.js`、`proto/maplibre.html`：地圖本體。
- `proto/kit3d.js`：繪圖零件，例如 `block`、`solid`、`roofOver`、`shape`、`loft`、`stick`、`ball`、`rail`，零件表在 CONTRIBUTING.md。
- `landmarks/NN-*.js`：手工地標，一區一檔，依檔名順序串接成一支程式。
  - `00-common.js` 放共用色票與零件。
  - 每個地標用 `LANDMARKS.push({ name, ids, build })` 登記。
  - `18-shops.js`：建築內的店家（`SHOPS`）與室內櫃位；室內物件用 `interior: '建築名'` 登記，平常隱藏。
  - `20-rooms.js`：建築內的廳室（也登記在 `SHOPS`，可設 `z` 樓層高度、`only` 只打開某一翼、`room` 同棟多間時只顯示那一間）。
  - `21-shuiyuan.js`：校外生活圈「水源街」的店屋（水源街二段、74巷、92巷）。
  - `22-daxuecheng.js`、`23-jinjimu.js`、`24-datianliao.js`：大學城（含翰林橋、力霸橋）、金雞母、大田寮的建築與店屋；共用 `streetBuilding()`、`shophouse()`、`footBridge()`。
  - `25-food-picks.js`：美食推薦（`FOOD_PICKS`：店名對推薦菜色）。校外生活圈目前只顯示推薦店（`FOOD_PICKS_ONLY`），點開圖標顯示推薦菜色；推薦店若不在 21-24 的清單內也在這裡補上。
  - 校外店家不用 OSM，各檔用 `AREA_SHOP_LIST.push(...)` 登記 Google 地圖查證過的店名與位置；生活圈範圍在 `proto/maplibre.js` 的 `AREAS`（`shops: true` 的區塊才列入店家）。
- `work/city.json`：一般建築樣式、視角（`views`）、Field notes（`notes`）。
- `work/places.json`：校內清單的名稱、類別、圖標與隱藏項目，以及手工物件的位移與旋轉（`moves`，維護者用本機開發頁編輯）。
- `work/icons.json`：2D 圖標（CNS16282，台灣設計研究院，CC BY 4.0）。
- `work/scene.json`：由 OpenStreetMap 轉出的場景。**不要手改**，要調整就寫成 `tools/` 裡可重跑的腳本，例如 `tools/sports.py`、`tools/thin_trees.py`。
- `docs/buildings.md`：每棟地標的建模狀態。`docs/sources.md`：來源清單。
- **座標**：公尺，以地塊中心為原點，`x`、`y` 是地面，`z` 往上。地塊轉了 60.5 度，所以 `x`、`y` 不是正東和正北。

## 規則

1. **照參考資料畫，不憑印象**：沒有依據的部分寫進 Field notes，標成「示意」或「推定」。
2. **照片版權**：沒有授權的照片只能看著畫，不要放進 repo。例如淡江校園素材庫、Google 街景、使用者自己傳的截圖。
3. **畫風**：
   - 顏色不比實物鮮豔，不加漸層或發光。
   - 欄杆用 `rail()`，不用半透明面。
   - 細節抓大特徵就好。
4. **繪圖指令放在 `obj(輪廓, 高度, () => ...)` 的函式裡**，建置時才收得到。
5. **夜晚發光**：用 `LANTERN` 色或暖光色，不要在地標裡判斷 `SEASON.night`，因為建築只在載入時建一次。
6. **新增或修改地標時一併更新**：
   - `work/city.json` 的視角與 Field notes。
   - `docs/buildings.md` 的狀態列：狀態寫「照片」「文字」「部分示意」「示意」之一。
   - `docs/sources.md`。
7. **完成前檢查**：
   - 建置不出錯。
   - 用 `python tools/build.py --check <x>,<y>` 看總覽圖：六個方向沒有破洞、穿模、方向錯誤，夜景正常。
   - 工具回報主控台沒有錯誤。
8. **協作方式**：協作者都是寫程式的人，fork 後開 Pull Request。
9. **不要推送或提交，除非使用者要求**。`dev/` 是維護者本機專用的資料夾，不在 repo 裡；沒有它也能正常開發。`app/` 是手機 App 版的外殼（manifest、service worker、圖示），GitHub Pages 會一起發布到 `/app/`。
