# 獨自成英雄 · 技術與設計（Web）

## 架構
React 19 + Vite + TypeScript 前端；wouter 路由；tRPC 11 + Express 後端；Drizzle/MySQL 資料庫（`hero_guilds`、`hero_guild_members`）。遊戲計算集中於 `shared/game/`（`engine.ts` 純函數、`exercises.ts` 動作圖鑑、`heroes.ts` 英雄資料與圖片地址、`types.ts`）。玩家狀態存於 localStorage（key `solohero-player-v1`），健康資料不送伺服器；隊伍以隨機訪客 ID 識別，經 `server/guilds.ts` 的 `team.get/create/join/sync/leave` 同步。

`client/src/game/primitives.tsx` 提供與 React Native 同名的 View/Text/Pressable/ScrollView/TextInput/Image/LinearGradient，讓原有手機介面一比一轉成 HTML/CSS；`client/src/game/ui.tsx` 為遊戲元件庫（PageShell、Panel、PrimaryButton、RingProgress、FadeIn、Spinning、Tag 等）。`client/src/game/player-provider.tsx` 管理狀態與跨日重置；`failure-overlay.tsx` 呈現紅光契約中斷警告。圖示改用 lucide-react，SVG 由 `client/src/game/svg.tsx` 輸出。圖片以 `/manus-storage/public/...` 引用；項目標誌為 `assets/images/icon.png`。

Express 先掛載 `/api/health`、平台設定、OAuth 及 `/api/trpc`；其後的 `/api/*` 未命中請求固定回 JSON 404，禁止 SPA fallback 將 HTML 當成 API 回應。`/standalone.html`（亦支援 `/solohero-standalone.html`）提供已內嵌圖片的單檔版本作 HTTP 預覽；檔案下載後可用 `file://` 開啟，兩種模式均使用 hash routing，隊伍 API 只在有伺服器的預覽／部署環境可用。

## 路由
`/` 啟動分流（未締約顯示引導，否則主基地）；`/ceremony` 全螢幕契約儀式；`/training` 今日訓練契約；`/boss` 每月 BOSS 與 SP 升級；`/team` 隊伍與邀請碼；`/profile` 英雄終端；`/tutorial/:id` 動作圖鑑。主基地／訓練／BOSS／隊伍顯示底部切角 HUD；其他頁面需已締約才可進入。

## 視覺方向
第二輪 redesign 採用「EVA-inspired command-terminal」：新世紀福音戰士式的扁平機械情報介面語言，配合異世界轉生星門儀式。只借用角形構圖、警示色及資訊圖層美學，不複製官方標誌、字體或角色。

- Design Movement：90 年代日系機甲／動畫戰術終端，扁平工業圖形、資訊恐怖與英雄召喚儀式；避免玻璃、圓角及通用卡片堆疊。
- Core Principles：幾何張力、固定視窗、戰術資訊層次、角色主體；每頁首屏即可完成主要操作。
- Color Philosophy：深空黑 #05070C 為終端底；契約青 #7AF5FF 為系統連接，警示琥珀 #FFB627 為操作與能量，品紅 #FF2E88 為狀態／中斷；英雄主色於締約後接管舞台與 dock。紅色只用於失敗結算和危險，不濫用。
- Layout Paradigm：100dvh flex shell：32px HUD、64px 標題、彈性內容、操作 dock 與底部72px導航；內容可切換但不讓 body 滾動。桌面 620px 置中，底部預留88px給浮動導航。
- Signature Elements：巨型斜切英雄框、標題 ghost-code、掃描線／資訊刻線、半調網點與戰術準星。邀請碼為六個分段字格。
- Interaction Philosophy：hover／focus／active 提供亮度、斜切邊框、光暈回應；英雄立繪跟指標輕微3D傾斜（X ≤4°、Y ≤7°），準星定位於指標，離場復位；長按契約和打卡二次確認仍保留。
- Animation：470ms斜切光幕路由進場、英雄雷達環旋轉、透明立繪浮動與掃描；BOSS 是單角色 GPU 骨架變形、胸口能量爆發與震動。全部尊重 `prefers-reduced-motion`，不把主要操作放進延遲動畫後。
- Typography System：PingFang TC/HK、Noto Sans TC 粗黑中文標題；ui-monospace 小號英文系統代號、讀數及邀請碼。標題使用斜切、重影與超大字距對比。
- Brand Essence：把每天的身體訓練變成自己的英雄契約；堅定、中二、包容。所有文案維持原有意思和用詞。
- Brand Voice：像戰術系統對玩家下令。「一個小回合也算前進。」「失敗不是身份。今天只需要一個小回合，重新出發。」
- Wordmark & Logo：沿用既有四向水晶光羽劍印，搭配命令列 HUD 菱形標記；不新增官方 IP 標誌。
- Signature Brand Color：終端青 #7AF5FF；締約後隨英雄主題色切換。

第二輪共用元件以 `sh-command-page`、`sh-title-command`、`sh-command-body`、`sh-command-dock`、`sh-command-button`、`sh-eva-surface` 及 `sh-telemetry-strip` 串連，幾何背景由 `PageShell` 的 slabs／halftone 繪製。`.sh-app > .sh-route-stage` 是 flex column，且高度限制於 flex 分配中，`PageShell` 的內層需 flex:1，否則絕對定位英雄舞台會收縮到 0 高。主基地 `InteractiveHeroStage` 只在該舞台元素寫入 --px／--py／--rx／--ry，不改全域 pointer；輪廓、地台及雷達以 CSS 繪製，保留英雄圖片。Ceremony 大斜切人物背景與誓言終端共用原英雄資料。FailureOverlay 只在 failures 新增時顯示，並以紅黑幾何、三欄結果與原有安全文案呈現。

## 英雄圖片
19 位英雄跟隨使用者原 html 的 id、名稱、主題色與圖片，列表資料集中於 `shared/game/heroes.ts`。圖片上傳至 `/manus-storage/public/`，透明 RGBA 立繪，不包白底框。原 5 位原創英雄資料不再為現行陣容。BOSS reference 原圖保留為 `client/public/images/boss-reference.jpeg`（2×2 contact sheet），但遊戲只載入左上角色裁出的 `boss-idle-reference.webp`，不再把四格拼圖顯示於遊戲內。教學插畫、透明徽記仍在項目公共儲存空間。Standalone 建置將所有 `/manus-storage/public/*` 圖片及 `client/public/images/*` 轉成 data URI，下載後離線可用。

## 規則與安全性
資料驗證 18–99 歲、身高 100–230cm、體重 25–300kg；體脂 3–70%（可留空）；BMI <13 或 >50 提示先作專業評估。使用本機日期 key；打卡只領一次；測試失敗為本地模擬。傷患會替換高負荷動作並顯示專業人員提醒。SP 升級消耗點數並永久提升屬性；每日 BOSS 攻擊不重複計算。隊伍伺服器只保存遊戲暱稱與進度；邀請碼公開可讀，不儲存健康或身份驗證資料。

## 測試
`server/game.test.ts` 覆蓋任務生成、獎勵、連勝、欠勤、失敗、SP 升級、BOSS、日期與等級；`server/team.test.ts` 覆蓋隊伍建立、加入、同步、八人上限、隊長接任與解散；`server/render.test.ts` 覆蓋 SSR UI、BOSS canvas 角色動畫及禁止 slideshow 回歸、性別呈現。`pnpm check`、`pnpm test`（155 tests）、`pnpm build` 及 standalone build 必須全部通過。手機視覺 QA 使用隔離 QA 存檔的375×812 iframe，透過預覽代理確保 `/manus-storage` 圖片可載入，不操作公開玩家資料；量度 scrollWidth／scrollHeight 與 dock 邊界，確認固定頁面不溢出。BOSS 動畫以瀏覽器精確時刻角色像素差異驗證 idle 運動，攻擊狀態以多幀即時 DOM 狀態實測，擊破暗場及 reduced-motion 靜態幀驗證。無 GPU 瀏覽器的合成截圖可能比實際攻擊播放更慢，不能用截圖耗時推算動畫時長。GitHub Pages 為靜態 host，不提供組隊 API；完整伺服器 Web App 使用 Manus 部署。

## Interaction upgrade
共用 `sh-route-stage` 為路由內容提供固定高度的進場 transition，CSS hover／focus／active feedback 只改變光線、邊框與深度，不改動產品文案。BOSS 頁面使用 `BossSpriteStage` 的 WebGL shader 對單一角色原畫做連續呼吸、頭部擺動、觸手流動、胸口脈衝與 attack envelope。`visualRef` 保存角色狀態與 attack start，rAF 直接讀取，避免每幀 React 重繪；攻擊完成後回 idle，擊破後暫停並使用灰度、暗場與 overlay，不切換 pose。每次攻擊不重建 WebGL context。Shader 可選 fallback 到同角色靜態 WebP；reduced-motion 凍結 shader 時間但仍可重繪攻擊 flash 與擊破狀態。GPU 畫布很小（320×180 CSS），紋理只載入單角色裁圖，避免影片下載成本與本輪影片生成費用。`PlayerProfile.gender` 在 onboarding 保存一次，Profile avatar 終端直接以 presentation tag 呈現，未新增第二次輸入流程。

第二輪 EVA command-terminal CSS 以命令 dock 斜切邊框、粗大黃／英雄色操作條、標題重影、英雄戰術舞台、分段邀請碼、大斜切契約角色、紅黑失敗終端為核心。`Home.tsx` 的新舞台是 React 組件，pointer move 及 leave 均在 component 內重設局部變數；`Team.tsx` 直接取 hero.id 保持 HeroId 型別。`sh-app > sh-route-stage` 與內層 shell 的 flex 高度傳遞必須保留，這是主基地英雄舞台全高呈現的關鍵。CSS 末尾 media query 支援矮屏／窄手機；reduced-motion 移除舞台光幕、掃描及旋轉動畫，但保留所有功能。`Home`／`Training`／`Team`／`Boss`／`Ceremony`／failure 均完成手機實測。
