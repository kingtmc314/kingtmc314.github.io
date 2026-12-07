# 軌跡實驗室 / Locus Lab

## 繁體中文

`index.html` 是自包含的單一 HTML，已內嵌程式與樣式；可直接以瀏覽器開啟。`src/` 保留組裝所需原始碼。以下指令在 `locus-lab` 目錄執行：

```sh
python3 src/assemble.py       # 以 Python 3 重建 index.html
node src/exact_solutions.js   # 執行 Node.js 數學測試
```

組裝器依據自身位置尋找檔案，也可從其他工作目錄以其路徑執行。修改 `src/` 後，請先重新組裝，並將 `src/` 變更與更新後的 `index.html` 一併提交，讓 GitHub Pages 和 Vercel 發佈同步的成品。

**GitHub Pages：** 此儲存庫現有的 Pages 來源是 `main` 分支的根目錄 `/`，軌跡實驗室保留在 `locus-lab/`，網址為 <https://kingtmc314.github.io/locus-lab/>。請勿把 Pages 根目錄改為 `locus-lab`，以免影響此儲存庫的其他網站。

**Vercel：** 正式網址為 <https://locus-lab-alpha.vercel.app/>。獨立的 `locus-lab` 專案連接此 GitHub 儲存庫，Root Directory 設為 `locus-lab`。本目錄的 `vercel.json` 指定不使用框架、不執行 build 或 install，並以專案根目錄 `.` 作為靜態輸出目錄；`index.html` 直接作為靜態 HTML 提供。推送 production branch 會觸發正式部署，其他分支一般會建立預覽部署。

## English

`index.html` is a self-contained single HTML file with inline code and styles; open it directly in a browser. `src/` contains the assembly sources. Run these commands from `locus-lab`:

```sh
python3 src/assemble.py       # Rebuild index.html with Python 3
node src/exact_solutions.js   # Run the Node.js math tests
```

The assembler locates its files relative to itself, so it can also be invoked by path from another working directory. After changing `src/`, rebuild and commit both the source changes and the updated `index.html` so GitHub Pages and Vercel publish the matching output.

**GitHub Pages:** This repository's existing Pages source is the root directory `/` of the `main` branch. Locus Lab remains at `locus-lab/` and is available at <https://kingtmc314.github.io/locus-lab/>. Do not change the Pages root to `locus-lab`, as that would affect the repository's other websites.

**Vercel:** The production site is <https://locus-lab-alpha.vercel.app/>. The separate `locus-lab` project is connected to this GitHub repository, with Root Directory set to `locus-lab`. This folder's `vercel.json` specifies no framework, build or install command, and uses the project root `.` as the static output directory; `index.html` is served as static HTML. Pushes to the production branch trigger production deployments; other branches generally create previews.
