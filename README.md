# Lingo · 英文單字練習平台（MVP）

Lingo 是一個面向**個人自學**的**移動優先英文單字練習平台**。核心循環：學單字 →
用 **SM-2 間隔重複算法**（Anki 同款邏輯）安排複習 → 用測驗驗收。本倉庫為可部署的完整 MVP。

## 功能範圍（MVP）

- **單字庫**：20 個內建精選單字（含音標、中文、例句、CEFR 等級）+ 用戶可自建單字、搜尋
- **學習卡**：卡片式瀏覽，正面英文/音標，翻面看中文+例句
- **複習隊列**：SM-2 排出「今天該複習」的單字；新單字自動補入；評分「忘了 / 模糊 / 記得」影響下次間隔
- **測驗模式**：中翻英 / 英翻中 選擇題（10 題），含干擾項、即時計分
- **進度儀表板**：已學數、待複習數、連續天數、測驗正確率

## 技術棧

| 層 | 選型 |
|---|---|
| 前端 / 移動端 | Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS（移動優先，最大寬 480px 模擬 App） |
| 後端 | Next.js Route Handlers（REST API） |
| 數據庫 | PostgreSQL + Prisma ORM |
| 認證 | NextAuth.js（Credentials，郵箱 + 密碼，含註冊） |
| 複習算法 | SM-2 間隔重複（純後端計算，無外部依賴） |

## 本地開發

```bash
# 1. 啟動本地 PostgreSQL（需先裝 Docker Desktop）
docker compose up -d db

# 2. 安裝依賴
npm install

# 3. 環境變數
cp .env.example .env        # 預設已對齊 docker-compose 連線

# 4. 建表 + 灌內建單字
npm run db:push
npm run db:seed

# 5. 啟動
npm run dev
# 打開 http://localhost:3000
```

### 演示帳號

首頁有「註冊」可按，也可直接用演示帳號：
- 郵箱：`demo@lingo.app`
- 密碼：`lingo1234`

> 種子用戶無密碼雜湊，後端對其放行演示密碼 `lingo1234`；自行註冊的用戶會正常雜湊儲存
> （見 `src/lib/auth.ts` 的 `authorize`）。

## 部署到 Vercel

1. 推到 GitHub，在 [Vercel](https://vercel.com) 匯入（自動識別 Next.js）。
2. 環境變數：`DATABASE_URL`（託管 Postgres，如 Supabase / Neon）、`NEXTAUTH_SECRET`
   （`openssl rand -base64 32`）、`NEXTAUTH_URL`（生產網域）。
3. 部署後執行 `npx prisma db push && npm run db:seed`。

## 項目結構

```
src/
  app/
    layout.tsx               根佈局（Providers + 手機容器）
    page.tsx                 首頁儀表板
    login/                   登入 / 註冊
    review/                  複習卡片流（SM-2）
    quiz/                    測驗模式
    words/                   單字庫（搜尋 + 自建）
    api/
      auth/[...nextauth]/    NextAuth 入口
      auth/register/         註冊
      words/                 單字列表 / 自建
      review/                今日隊列 / 提交評分（SM-2）
      quiz/                  出題 / 批改
      stats/                 進度統計
  components/                Providers、底部導航
  lib/                       prisma client、auth、api 工具、前端 client、sm2 算法
prisma/
  schema.prisma             數據模型
  seed.ts                   內建單字
```

## 數據模型

- **User**：用戶
- **Word**：單字（term / phonetic / meaning / example / exampleZh / level；createdBy 為 null 表示系統內建）
- **UserWord**：每個用戶對每個單字的學習記錄（ease / interval / repetitions / dueDate，SM-2 狀態）
- **QuizResult**：測驗作答記錄（用於正確率與連續天數估算）

## SM-2 算法簡述

每次複習回傳品質 `quality ∈ {0 忘了, 3 模糊, 5 記得}`：
- 答錯（<3）：連續次數歸零、間隔歸零（下次馬上再出）
- 答對：第 1 次間隔 1 天、第 2 次 6 天、之後 `間隔 × 容易度因子`
- 容易度因子隨答對品質調整，下限 1.3

## 下一步可擴展

- 聽力發音（Web Speech API / TTS）
- AI 生成個人化例句、句子改寫練習
- 錯題本、學習日曆
- 詞庫分類 / 主題包 / 匯入 CSV
- 推播提醒複習
