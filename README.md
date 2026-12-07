# Maths Project

此儲存庫保存數學學習網站。`curve-analyzer/index.html` 是 **Differentiation and Curve Sketching** 的完整正式原始碼，包含 HTML、CSS、JavaScript、雙語教材與互動推導；不需要 React、Vite 或建置步驟。

`circle-geometry/` 及 `locus-lab/` 是同一儲存庫內的其他網站，本次部署保留它們，並且不會把它們當作 Curve Sketching 的入口。

## Differentiation and Curve Sketching

分頁依次為 First Principles、Analyzer、Area & Volume、AI Assistant、Reference。介面支援繁體中文與英文，採用深墨綠與暖白的數學筆記設計。First Principles 提供逐步推導播放器與精確符號結果，Reference 提供八個 DSE M2 主題的原創例題與練習。

三角函數輸入使用弧度。`x = a` 代表曲線在該 x 座標的切線斜率；精確值優先，繪圖及另行標示的估算使用數值。無法提供完整已驗證推導的輸入會提示限制，不會把數值估算冒充精確證明。

網站的 mathjs 12.4.3、KaTeX 0.16.9、Three.js 0.160.1 由 CDN 載入，因此首次使用需要網絡。AI Assistant 為網站內建的數學解題工具，不需要上傳 API 金鑰。課程來源與教學界線見 [M2 教材來源](docs/m2-curriculum.md)。

## GitHub Pages

正式網址：https://kingtmc314.github.io/curve-analyzer/

保留現有設定：Production branch `main`，GitHub Pages Source 為 `main` 的 `/`。不要將 Pages 根目錄改成 `curve-analyzer`，以免影響其他數學網站。

## Vercel

匯入 GitHub repository `kingtmc314/kingtmc314.github.io`，為此網站建立或連接一個 Vercel Project：

- Root Directory：`curve-analyzer`
- Framework Preset：`Other`
- Production Branch：`main`
- Build Command：空白；不需要 build。
- Install Command：空白；執行時依賴由 CDN 載入。
- Output Directory：`.`

`curve-analyzer/vercel.json` 已保存上述靜態建置設定。必須同時在 Vercel Project 設定正確的 Root Directory；此檔案不會自行改變 Project Root Directory。Git 匯入成功後，`main` 的新提交會觸發 Vercel production deployment。部署完成與網址須以 Vercel 回報和正式網站檢查為準。

官方設定文件：[靜態 Build 設定](https://vercel.com/docs/builds/configure-a-build)、[Git 部署](https://vercel.com/docs/git)、[同一 repo 的多個網站](https://vercel.com/docs/monorepos)。

## 可重現測試

測試從正式 `curve-analyzer/index.html` 直接抽出基本原理引擎，不使用過時的整合片段。Node.js 18 或以上及 npm 即可安裝測試依賴：

```sh
npm ci
npx playwright install chromium
npm test
```

`npm run test:engine` 核對精確計算、KaTeX 公式及不合法輸入。`npm run test:site` 自動啟動臨時本地 HTTP 伺服器，執行 46 項瀏覽器回歸測試，並在完成後關閉它。

也可以直接檢查 Vercel 正式頁面：

```sh
SITE_URL=https://YOUR-PROJECT.vercel.app/ npm run test:site
```

若環境已有 Chromium，可用 `CHROMIUM_PATH=/usr/bin/chromium npm run test:site`。瀏覽器測試需要網絡以載入 CDN。測試截圖與 JSON 結果輸出至 `tests/artifacts/`，不加入 Git。

`package.json` 的依賴僅供測試；部署網站不需要安裝它們。`node_modules`、Vercel 本地連接資訊、環境變數檔與臨時日誌均已排除於 Git。
