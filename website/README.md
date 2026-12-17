# HUA 瞌睡猫静态官网

作者：苏华suhua

本目录是瞌睡猫（发布文件 `sleepy-cat.exe`）的纯静态官网，无构建依赖，直接打开 `index.html` 即可预览。页面包含本地 Canvas 氛围粒子、滚动进度、卡片景深反馈，以及每 10 秒在“日间 · 奶油晨光”和“夜深了 · 星月与窗灯”之间切换的场景轮换；支持手动选择与暂停，并尊重 `prefers-reduced-motion`。

当前产品版本：`1.0.11`。首次运行会检测 Windows 10/11 x64、WebView2 与 Bun 1.4.2，缺失组件可选择目录后后台安装；Playwright 仅为开发测试依赖，不随 exe 分发。

## 页面入口

- 产品介绍与下载：`index.html`
- 发布下载：<https://github.com/SuhualikeProgramming/SleepyCat/releases>
- 详细说明与源码：<https://github.com/SuhualikeProgramming/sleepy-cat-resource>

## 部署

将本目录作为静态站点根目录部署到 GitHub Pages、Cloudflare Pages、对象存储或任意 Web 服务器即可，无需后端服务。
