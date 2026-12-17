# 🐑 羊了个羊 · Sheep a Sheep (Tauri v2 + PWA)

使用 **Tauri v2 + TypeScript + Vite + PWA** 开发的跨平台「羊了个羊」同款三消堆叠益智小游戏，一套代码支持 **iOS、Android、macOS、Windows 以及 PWA（离线可安装网页版）**。

🌐 **在线试玩（PWA）**：https://mrooze-zeng.github.io/sheep-a-sheep/  
📦 **全平台安装包下载**：[GitHub Releases](https://github.com/Mrooze-zeng/sheep-a-sheep/releases)

## 📸 游戏截图

| 第 1 关 · 新手羊圈 | 第 2 关 · 经典地狱 | 每日可解挑战 |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/level1.png" alt="第1关新手羊圈" width="240" /> | <img src="./docs/screenshots/level2.png" alt="第2关经典地狱" width="240" /> | <img src="./docs/screenshots/daily.png" alt="每日可解挑战" width="240" /> |

## ✨ 游戏特色

- **经典三消堆叠玩法**：多层级遮挡判定（被压住的卡牌自动变暗锁定），底部 7 格消除槽，凑齐 3 张相同卡牌自动消除。
- **三种模式**：
  - **第 1 关 · 新手羊圈**：18 张牌 2 层热身，轻松上手。
  - **第 2 关 · 经典地狱**：高密度多层金字塔 + 左右盲盒叠牌区。
  - **每日可解挑战**：基于日期种子的平衡牌局，每天一局。
- **三大经典道具 + 免费复活**：
  - ⬆️ **移出 3 张**：将槽位前 3 张牌移到暂存区。
  - ↩️ **撤回**：撤销上一步选牌。
  - 🔀 **洗牌**：随机打乱场上剩余卡牌图案。
  - ✨ **免费复活**：槽位满时可免费复活一次。
- **零外部图片依赖**：14 种自定义矢量农场卡牌 SVG + Web Audio 合成音效与背景音乐。
- **原生全平台 + PWA**：自带 Service Worker 与 Web App Manifest，支持添加到手机/桌面主屏幕离线畅玩。

## 🚀 本地开发与打包

### 1. 安装依赖
```bash
npm install
```

### 2. Web / PWA 模式
```bash
npm run dev       # 本地开发预览
npm run build     # 生成 PWA 产物到 dist/
```

### 3. 桌面端（Windows / macOS）
```bash
npm run tauri:dev     # 启动桌面调试窗口
npm run tauri:build   # 生成当前系统的安装包（Windows .msi/.exe 或 macOS .dmg/.app）
```

### 4. 移动端（Android / iOS）
```bash
# Android（需要 JDK 17 + Android SDK/NDK + Rust Android targets）
npm run tauri:android:init
npm run tauri:android:build

# iOS（仅限 macOS + Xcode）
npm run tauri:ios:init
npm run tauri:ios:build
```

## 🤖 GitHub Actions 全平台自动打包

本项目已内置 `.github/workflows/build-all-platforms.yml`：
- 推送到 `main` 分支：自动构建 **Windows / macOS / Android APK / iOS（未签名 IPA） / PWA**，并将 PWA 自动部署到 **GitHub Pages**。
- 推送 `v*` 标签（如 `git tag v1.0.0 && git push --tags`）：自动创建 GitHub Release 并附带全平台安装包。
