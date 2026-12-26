# Fortune_FE — 星座运势与抽签 Web 前端 (React + Vite + Tailwind + Firebase SDK)

本目录承载所有**前端职责**：UI 页面、抽签动画、表单校验、本地缓存，以及严格分离的 `src/services/` Firebase 消费层。

## 前后端职责边界
- **允许直接读取（Firestore SDK）**：
  - `daily_horoscopes/{YYYY-MM-DD}_{zodiac_sign}`（配合本地 `localStorage` 缓存，零额外 Cloud Function 费用）
  - 当前登录用户自己的 `users/{uid}` 与 `fortune_draws` 历史记录、只读签文库 `fortune_lots`
- **所有敏感写入与核心算法走后端（`Fortune_BE` Cloud Functions）**：
  - `registerUserProfile`（后端推断星座并写入 `users/{uid}`）
  - `drawDailyFortune`（后端校验今日限抽、近 7 次去重、连抽 2 次下/下下签保底并写入 `fortune_draws`）
- **安全规范**：前端不包含任何 Gemini API Key，也不包含直接写入 `fortune_draws` / `users` 的客户端代码。

## 本地运行
```bash
npm install
cp .env.example .env   # 填入 Firebase Web App 配置，或设置 VITE_USE_EMULATOR=true 连接本地 Fortune_BE 模拟器
npm run dev
```
> 若尚未配置 `.env`，打开页面后可点击「进入本地 UI 预览模式」直接体验完整界面与抽签动画。
