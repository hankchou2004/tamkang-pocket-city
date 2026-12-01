# 淡江大學淡水校園地圖

淡江大學淡水校園的手繪風立體地圖，手機和電腦都能用。底圖是 MapLibre，校園裡的建築依照片手工建模。畫面呈現淡水「現在」的樣子：天氣跟著即時資料，明暗跟著當下的太陽，從白天、黃昏一路到夜晚。

**線上瀏覽：** https://hankchou2004.github.io/tamkang-pocket-city/ （`main` 更新後由 GitHub Actions 自動重建）

**手機 App：** https://hankchou2004.github.io/tamkang-pocket-city/app/ ，用手機開啟後「加入主畫面」（iPhone 用 Safari 的分享選單，Android 用 Chrome 的選單），就會以全螢幕 App 開啟。

- **3D**（預設）：可以自由移動、旋轉、傾斜，點建築會飛到它的正面。
- **2D**：正上方俯視，顯示路名，校內的建築與設施以公共圖標標示，點一下顯示全名。

## 資料來源

- 底圖：MapLibre GL JS（BSD-3）與 OpenFreeMap 向量圖磚（© OpenMapTiles © OpenStreetMap）。
- 建築輪廓、道路、步道與水域：OpenStreetMap（ODbL）。
- 重要建築：依照片與文獻手工建模，來源列在 [docs/sources.md](docs/sources.md)，建模狀態在 [docs/buildings.md](docs/buildings.md)。
- 立體建築的繪製：three.js（MIT）。
- 2D 圖標：台灣設計研究院 CNS16282 公共圖標（CC BY 4.0）。
- 天氣：[Open-Meteo](https://open-meteo.com/)。

## 開發

只需要 Python 3.9 以上，不用安裝任何套件。

```
python tools/build.py                          # 產生 _site/index.html（同一份也在 _site/proto/maplibre.html）
python -m http.server 8000 -d _site            # 開 http://localhost:8000/
python tools/build.py --check 168,-62          # 在地塊座標 (168, -62) 拍六個方向加正上方，白天與夜晚各一張總覽圖
```

截圖另外需要 Node 22 以上與 Google Chrome，Chrome 找不到時，設定 `CHROME` 指向 chrome.exe。網址加 `?at=2026-11-27T19:30&wx=rain` 可以固定時間與天氣（`clear`、`drizzle`、`rain`、`fog`）。

## 檔案結構

| 位置 | 內容 |
|---|---|
| `proto/maplibre.js`、`proto/maplibre.html` | 地圖本體：底圖樣式、2D／3D、圖標、天空、天氣與明暗 |
| `proto/kit3d.js` | 繪圖零件（`block`、`roofOver`、`loft`、`shape`、`stick`、`ball`…），把地標程式變成立體模型 |
| `landmarks/*.js` | 手工地標，一區一檔，依檔名順序載入；`00-common.js` 是共用色票與零件 |
| `work/city.json` | 一般建築的樣式、視角、Field notes |
| `work/places.json` | 校內清單的名稱、類別與隱藏的重複項目 |
| `work/icons.json` | 2D 圖標（由 `tools/fetch_icons.py` 產生） |
| `work/live.json` | 天氣與明暗的設定 |
| `work/zones.json`、`campus-boundary.json` | 校園範圍與區域底色 |
| `work/scene.json` | 由 OpenStreetMap 轉出的場景，不手改 |
| `work/osm.json`、`plot.json` | 原始地圖資料與地塊位置 |
| `tools/` | 建置、截圖與資料整理腳本 |
| `vendor/three/` | three.js r159（MIT） |
| `docs/` | 來源清單、建模狀態 |

## 協作

歡迎寫程式的朋友一起改：fork 之後開 Pull Request。流程與規則見 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 授權

- 程式碼：MIT，見 [LICENSE](LICENSE)。文字內容：CC BY-SA 4.0，見 [LICENSE-CONTENT.md](LICENSE-CONTENT.md)。
- 地圖資料 © OpenStreetMap contributors（ODbL）；底圖 © OpenMapTiles © OpenStreetMap。
- 圖標 © 台灣設計研究院，CC BY 4.0。
- **致謝**：本專案最早以 April Zhu 的 [Pocket City](https://april-zhu.com/pocketcity) 建立。目前已不含它的引擎檔案，但繪圖零件的名稱與用法、明暗三階與夜色的配色公式，是參照它的做法改寫的。
