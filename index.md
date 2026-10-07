# mdedit — 索引

> 簡介: **MDEdit** — 高效能現代 Markdown 檢視器與視覺化編輯器,內建「**Triple Visual Diagram Engine**」(Mermaid.js、Editorial Native SVG、Draw.io),同時支援 Tauri v2 桌面應用,並具備**獨立 HTML 匯出引擎**(可在離線/單檔環境分享 Markdown)。

## 目錄結構

| 名稱 | 類型 | 說明 |
| --- | --- | --- |
| `src/` | TypeScript 源碼 | 主要應用程式碼 |
| `src-tauri/` | Tauri v2 Rust 核心 | 桌面應用 IPC 與 Rust 入口 |
| `public/` | 靜態資源 | 公共資產 (favicon 等) |
| `dist/` | 編譯輸出 | 前端編譯產物 |
| `release/` | 桌面打包輸出 | `MDEdit.exe`、`MDEdit_*_x64-setup.exe`、`MDEdit_*_x64_en-US.msi` (略,僅打包時存在) |
| `node_modules/` | 套件目錄 | npm 相依 (略) |

## 主要檔案

- `README.md` — 簡介 Triple Visual Diagram Engine、Quick Start (`npm run dev`)、Tauri dev/build 指令與 release 產物
- `package.json` — npm 設定與 scripts
- `vite.config.ts` / `tsconfig.json` — Vite + TypeScript 編譯設定
- `index.html` — Web entry HTML
- `fix-script.js` — 修補/工具腳本
- `scratch-md.js` — Markdown scratch 處理
- `start.bat` — Windows 啟動腳本

## 備註

- **三種圖表引擎**:
  1. **Mermaid.js** — flowchart / sequence / state / class / mindmap
  2. **Editorial Native SVG** — 無 sandbox、DOM-rendered,支援 4 主題(Clean Light / Dark Slate / Warm Paper / Original)即時切換,40%–400% 平滑縮放與平移
  3. **Draw.io (diagrams.net)** — 嵌入式檢視器、雙向 postMessage、自動解壓,可在外部編輯並輸出 PNG/SVG
- **獨立 HTML 匯出引擎**:受 SLS 與 MiniBot 啟發,將整份文件打包成單一自包含 `.html`,便於分享與 A4 列印。
- **桌面打包**:`npm run tauri:build` 會在 `release/` 輸出 portable `.exe`、NSIS installer 與 MSI installer。
- 開發模式啟動:`npm run dev`(Web) / `npm run tauri dev`(Tauri 桌面)。
- 為小型 Markdown 編輯器專案,目錄檔案精簡。
