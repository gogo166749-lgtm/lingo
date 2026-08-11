# Lingo 在你的 Windows 電腦上跑起來（超詳細新手版）

這份是給「完全沒碰過程式」的人看的。照順序做，一步一步來，不用懂原理。

---

## 第 0 步：先裝兩個軟體（只需裝一次）

### A. 裝 Node.js
1. 開瀏覽器去 https://nodejs.org
2. 按首頁那個綠色大鈕 **LTS** 下載（會拿到 .msi 檔）
3. 雙擊它 → 一直按 **Next / Install** → 最後 **Finish**
4. 驗證：按「開始」→ 搜尋 `PowerShell` → 打開，輸入：
   ```powershell
   node -v
   ```
   有出現 `v20.x` 或 `v22.x` 這種版本號就成功了。

### B. 裝 Docker Desktop
1. 去 https://www.docker.com/products/docker-desktop/
2. 下載 Windows 版，雙擊安裝（中間可能要勾選 WSL 2，全按預設）
3. 裝完**重開電腦**
4. 開「Docker Desktop」→ 等它跑起來，右下角系統匣出現鯨魚圖示、顯示 running
5. 驗證（PowerShell）：
   ```powershell
   docker --version
   ```
   有版本號就 OK。

---

## 第 1 步：下載專案（兩種方式，選一個）

### 方式一：用指令（快）
1. 開 PowerShell
2. 先選一個想放專案的資料夾，例如 `C:\projects`（沒這資料夾就先 `mkdir C:\projects`）
   ```powershell
   cd C:\projects
   ```
3. 下載：
   ```powershell
   git clone https://github.com/gogo166749-lgtm/lingo.git
   ```
   跑完後 `C:\projects\lingo` 就是專案資料夾。

> 如果 `git` 指令找不到：去 https://git-scm.com 裝 Git for Windows，裝完重開 PowerShell。

### 方式二：用 GitHub Desktop（不用打指令）
1. 去 https://desktop.github.com 下載安裝 GitHub Desktop
2. 開啟後登入你的 GitHub 帳號
3. 按 **File → Clone repository**
4. 選你的 `lingo` 倉庫 → 選一個存檔位置（如 `C:\projects`）→ **Clone**
5. 專案就下載到 `C:\projects\lingo`

---

## 第 2 步：把平台跑起來

繼續在 PowerShell（已經 `cd` 到 lingo 資料夾）：

```powershell
cd C:\projects\lingo
docker compose up -d db
npm install
copy .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

**每一行按完 Enter 等它跑完再按下一行。** 看到最後出現：
```
✓ Ready in x.xs
- Local: http://localhost:3000
```
就成功了。

打開瀏覽器去 **http://localhost:3000**：
- 登入帳號：`demo@lingo.app`
- 密碼：`lingo1234`
- 或按「註冊」自己建一個

---

## 第 3 步：以後每次要再打開平台

只要 Docker Desktop 有開著，PowerShell 裡：
```powershell
cd C:\projects\lingo
npm run dev
```
不用重裝、不用重灌資料庫。

---

## 常見問題

| 狀況 | 解法 |
|---|---|
| `docker compose up` 報 port 5432 被占用 | 你電腦可能已裝本機 Postgres。改 `docker-compose.yml` 的 `"5432:5432"` → `"5433:5432"`，`.env` 的 `DATABASE_URL` 埠號也改 5433 |
| `npm run db:push` 連不上 | 確認 Docker Desktop 有開、`docker compose ps` 看得到 lingo_db 是 Up |
| 頁面 500 / 一直轉 | 確認 `npm run dev` 還在跑，終端機沒報 DB 錯誤 |
| 想重來 | `docker compose down -v` 清掉資料，再 `npm run db:push` + `npm run db:seed` |

---

## 手機上看效果

電腦和手機連同一個 Wi-Fi，手機瀏覽器開 `http://<電腦區網IP>:3000`
（電腦 IP 用 PowerShell 打 `ipconfig` 查「IPv4 位址」）。
