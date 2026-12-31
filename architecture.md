# 獨自成英雄 · 技術與設計（Web）

## 架構
React 19 + Vite + TypeScript 前端；wouter 路由；tRPC 11 + Express 後端；Drizzle/MySQL 資料庫（`hero_guilds`、`hero_guild_members`）。遊戲計算集中於 `shared/game/`（`engine.ts` 純函數、`exercises.ts` 動作圖鑑、`heroes.ts` 英雄資料與圖片地址、`types.ts`）。玩家狀態存於 localStorage（key `solohero-player-v1`），健康資料不送伺服器；隊伍以隨機訪客 ID 識別，經 `server/guilds.ts` 的 `team.get/create/join/sync/leave` 同步。

`client/src/game/primitives.tsx` 提供與 React Native 同名的 View/Text/Pressable/ScrollView/TextInput/Image/LinearGradient，讓原有手機介面一比一轉成 HTML/CSS；`client/src/game/ui.tsx` 為遊戲元件庫（PageShell、Panel、PrimaryButton、RingProgress、FadeIn、Spinning、Tag 等）。`client/src/game/player-provider.tsx` 管理狀態與跨日重置；`failure-overlay.tsx` 呈現紅光契約中斷警告。圖示改用 lucide-react，SVG 由 `client/src/game/svg.tsx` 輸出。圖片以 `/manus-storage/public/...` 引用；項目標誌為 `assets/images/icon.png`。

Express 先掛載 `/api/health`、平台設定、OAuth 及 `/api/trpc`；其後的 `/api/*` 未命中請求固定回 JSON 404，禁止 SPA fallback 將 HTML 當成 API 回應。`/standalone.html`（亦支援 `/solohero-standalone.html`）提供已內嵌圖片的單檔版本作 HTTP 預覽；檔案下載後可用 `file://` 開啟，兩種模式均使用 hash routing，隊伍 API 只在有伺服器的預覽／部署環境可用。

## 路由
`/` 啟動分流（未締約顯示引導，否則主基地）；`/ceremony` 全螢幕契約儀式；`/training` 今日訓練契約；`/boss` 每月 BOSS 與 SP 升級；`/team` 隊伍與邀請碼；`/profile` 英雄終端；`/tutorial/:id` 動作圖鑑。主基地／訓練／BOSS／隊伍顯示底部切角 HUD；其他頁面需已締約才可進入。

## 視覺方向
沿用原手機版已確認的設計：「水晶式的 SAO 世界樹指揮介面」融合漆黑夜行英雄的切角金屬終端與異世界轉生星門儀式。

- Design Movement：2000 年代日系 VRMMO 介面，現代玻璃光幕，儀式性的科幻召喚。
- Core Principles：深空透明、切角幾何、資訊清楚、成長可見。
- Color Philosophy：基礎靛藍黑 #050914 代表未覺醒的日常；英雄主色為覺醒後的承諾；銀白 #EFF7FF 維持清晰，金色 #F1D6A0 用於獎勵，危險紅 #FF6A75 只用於脈衝警告，成功 #72F1C0。
- Layout Paradigm：非對稱英雄立繪配浮動任務光幕；拇指主要操作區集中下方，底部 HUD。
- Signature Elements：直排日式標題、英雄六角水晶徽記、1.5 秒契約光環。
- Interaction Philosophy：每次動作都有震動（支援時）與光線回應；完成需要真誠長按而非普通點擊；打卡需二次確認。
- Animation：標題逐字浮現、掃描雷射、BOSS 徽記旋轉、契約光環能量灌入、失敗紅光閃爍；全部遵循 `prefers-reduced-motion`，並提供輕觸締約。
- Typography System：系統中文黑體（PingFang TC/HK、Noto Sans TC）作正文；等寬英文字（ui-monospace）作 HUD 代號與數值；標題字距擴張。
- Brand Essence：讓每天的身體訓練成為成為自己英雄的契約。堅定、神秘、包容。
- Brand Voice：像遊戲系統與守誓者對話。「一個小回合也算前進。」「失敗不是身份。今天只需要一個小回合，重新出發。」
- Wordmark & Logo：四向尖銳水晶光羽組成向上劍印，青銀漸層與金點，外框六角能量線。
- Signature Brand Color：契約青 #72E6FF；覺醒後由英雄改變主色。

## 英雄圖片
- guardian（AURELION）：`/manus-storage/public/guardian-v1_7b3eb6c2.webp`
- nocturne（NOCTIS）：`/manus-storage/public/nocturne-v1_eac888f3.webp`
- valkyrie：`/manus-storage/public/valkyrie-v1_1113a6c5.webp`
- skitter：`/manus-storage/public/skitter-v1_de54c979.webp`
- kaen：`/manus-storage/public/kaen-v1_d524bc9c.webp`

教學插畫、透明徽記均在項目公共儲存空間。

## 規則與安全性
資料驗證 18–99 歲、身高 100–230cm、體重 25–300kg；體脂 3–70%（可留空）；BMI <13 或 >50 提示先作專業評估。使用本機日期 key；打卡只領一次；測試失敗為本地模擬。傷患會替換高負荷動作並顯示專業人員提醒。SP 升級消耗點數並永久提升屬性；每日 BOSS 攻擊不重複計算。隊伍伺服器只保存遊戲暱稱與進度；邀請碼公開可讀，不儲存健康或身份驗證資料。

## 測試
`server/game.test.ts` 覆蓋任務生成、獎勵、連勝、欠勤、失敗、SP 升級、BOSS、日期與等級；`server/team.test.ts` 覆蓋隊伍建立、加入、同步、八人上限、隊長接任與解散。

## Interaction upgrade
共用 `sh-route-stage` 為路由內容提供固定高度的進場 transition，CSS hover／focus／active feedback 只改變光線、邊框與深度，不改動產品文案。Boss 頁面以 `client/public/images/boss-reference.jpeg` 的 2×2 crop 作四格視覺狀態，透過 CSS background-position、overlay、damage readout 及 reduced-motion 規則完成待機、攻擊及擊破回饋。`PlayerProfile.gender` 在 onboarding 保存一次，Profile avatar 終端直接以 presentation tag 呈現，未新增第二次輸入流程。
