# 琴键 · 网页音游（下落式）

> **本文档职责**：项目背景、功能定位、怎么跑、文件放哪。
> 实现细节与迭代过程见 `文档\功能实现与修改记录.md`，界面方案见 `文档\UI优化说明.md`。
> 最后更新：2026-12-11

---

## 1. 背景

- 从一张落键钢琴参考图出发，先做成钢琴模拟器，再改造成下落式音游；视觉元素、文案、素材均为项目自有。
- 要解决的问题：想玩音游时不必装客户端、不必注册、不必等资源下载 —— 打开网页就能弹。
- 形态：单文件纯前端（`index.html` + 同级 `assets\`），无框架、无构建、无后端，双击可运行，也可丢到任意静态托管。

## 2. 功能定位

| 维度 | 定位 |
| --- | --- |
| 类型 | 下落式节奏游戏，4 / 6 / 8 轨，判定 + 连击 + 评级 + 结算 |
| 技术 | 原生 JavaScript + Canvas + Web Audio；CSS token 体系 |
| 内容 | 1439 首 = 1419 首 MIDI 曲库 + 12 首真实录音原声 + 8 首内置小样；支持导入 `.mid` 与本地音频自动生谱 |
| 运行 | 双击即玩；键盘 / 触屏 / 鼠标；竖屏与伪横屏均适配 |
| 交付 | 只需 `index.html` + `assets\`，相对位置不变 |

**不是什么**：不是音乐播放器或曲谱编辑器，不提供账号、排行榜、云端存档；设置与记录都在浏览器本地（localStorage / IndexedDB）。

## 3. 能做什么

- **玩**：四档判定、连击、长按条、交叉换列、粒子拖尾；选曲后 3 秒倒计时 + 琴块缓降入场，判定窗口不变。
- **评**：评级 S+ / S / A / B / C，结算页给曲名、轨数与难度、ALL PERFECT / FULL COMBO / AUTO 徽章，并统计 FAST（偏早）与 LATE（偏晚）。
- **选**：分类 / 难度 / 关键词筛选，收藏、最近、历史最高评级，首屏分页 + 封面懒加载，一键「随机一首」（在当前筛选范围内）。
- **调**：抽屉 10 项 —— 轨数、操作方式、声部（原声 / 琴音）、模式（手弹 / 演示）、落速、音量、判定偏移、背景暗度、击键音、全屏；另有「全部曲库」直达选曲页。设置全部持久化。
- **看**：演示模式自动演奏，适合纯欣赏或录屏，不计最高分与评级。
- **导入**：`.mid` 直接解析成谱；本地音频自动分析生谱并以原声播放。
- **适配**：键盘可达（Enter / Space）、触控目标 40–44px、减弱动效分支、深色统一滚动条。

## 4. 作用边界（结构性限制，不是故障）

1. MIDI 没有真人声：只有音符事件，多为钢琴改编 / 伴奏；要听真唱只能用 12 首原声或自己导入音频。
2. 削密算法可能误删旋律：每秒超过 4 音时按力度从小到大删，主旋律常比伴奏轻。
3. 部分卡片封面与曲名不完全对应（MIDI 标题本身是素材名），只保证每首封面不同。
4. 曲库 `songs.js` 约 5.3MB 同步加载，且**不能拆包懒加载**（发布链路只打包静态 `<script src>`）。
5. `viewport` 保留 `user-scalable=no`（Canvas 依赖固定缩放），属可访问性取舍。

## 5. 怎么跑 / 怎么部署

双击 `index.html`。若浏览器限制本地文件，在该目录起静态服务：

```powershell
cd D:\GitHub\Projects\钢琴网站
python -m http.server 8080     # http://localhost:8080/index.html
```

发布（自动打包 html + assets）：

```powershell
Set-Location -LiteralPath 'D:\GitHub\Projects\钢琴网站'
lark-cli apps +deploy --file-path ./index.html --app-id app_17kqnnv23pp
lark-cli apps +release-get --app-id app_17kqnnv23pp --release-id <id>   # 轮询到 status=finished
```

- app_id `app_17kqnnv23pp`，线上 `https://jcnvk5mjuc6p.doubao.link/app/app_17kqnnv23pp`
- PowerShell 下用 `Set-Location …;`，**不要加 `2>&1`**，成败只看返回 JSON 的 `ok`
- 发布时「4 reference(s) computed at run time」警告可忽略
- 换 Vercel / Netlify / Nginx：上传 `index.html` + `assets\` 即可

**GitHub Pages（备用访问口）**：仓库 `Sangyv6/piano-beat` 的 `main` 根目录已开启 Pages，线上 `https://sangyv6.github.io/piano-beat/`。

- 根目录 `index.html` 就是游戏本体（原 `琴键.html` 已并入，不再有跳转中转），打开域名根即玩。
- 中文文件名当不了首页，所以入口必须是 `index.html`；标题、描述、内联 SVG favicon 都在它 head 里。
- `.nojekyll` 必须留着，避免 Jekyll 过滤目录。
- 推 `main` 即自动重建，约 40~60 秒生效；查状态 `https://api.github.com/repos/Sangyv6/piano-beat/pages/builds/latest`。
- 国内访问偏慢（首次 3~10 秒），主力仍用 `doubao.link`，Pages 只作开源展示 / 备份。

**发布前 4 步自检**（每次改完都跑一遍）：

1. 文件齐全：`index.html`、`assets\js\{songs,audios}.js`、`assets\img\{hero,bg_*}.jpg` 共 11 个运行文件在位。
2. 相对路径：html 内 10 条本地引用 + `songs.js` / `audios.js` 的 `assets/img/` 前缀全部存在。
3. 语法与运行：`node --check` 两个 js；headless 打开封面页与 `?preview&song=60&t=9&lanes=6` 游戏页，控制台无 `Uncaught` / `404` / `Failed to load`。
4. 发布：`+deploy` 返回 `ok` 后轮询 `+release-get` 到 `finished`，线上再点一遍「开始 → 随机一首」确认可玩。

**版本管理**：本地已 `git init`（分支 `main`，含 `.gitignore`），远程是 GitHub **私有**仓库。日常三件套：

```powershell
cd D:\GitHub\Projects\钢琴网站
git add -A; git commit -m "改了什么"; git push
```

`.git` 只存历史，不影响运行，也不进部署包；`旧版\`、`*.bak`、`*.log` 已在 `.gitignore` 里排除。

## 6. 目录与文档导航

```
钢琴网站\
├─ index.html                     ← 唯一入口，双击即玩
├─ README.md                     ← 本文件
├─ assets\                       ← 运行依赖，部署必须随 html 一起
│   ├─ js\  songs.js（曲库 5.3MB，自动生成） / audios.js（12 首原声）
│   └─ img\ hero.jpg（主视觉） / bg_*.jpg（8 张兜底背景）
└─ 文档\
│   ├─ 功能实现与修改记录.md     ← 功能落点、玩法参数、迭代简史、待办
│   ├─ UI优化说明.md             ← 视觉体系、关键改动、踩坑与验收
│   └─ 截图\                     ← 当前版封面（桌面 / 手机）
```

| 想找什么 | 去哪里 |
| --- | --- |
| 这是什么、能干嘛、怎么跑 | 本文件 |
| 功能在哪实现、改了什么、为什么改 | `文档\功能实现与修改记录.md` |
| 界面为什么长这样、怎么调的 | `文档\UI优化说明.md` |

## 7. 文件归位规则与维护习惯

### 7.1 每个位置只放一种东西

| 位置 | 放什么 | 不放什么 |
| --- | --- | --- |
| 根目录 | 只有 `index.html` 和 `README.md` | 临时稿、备份、截图、调试脚本 |
| `assets\js\` | 运行时脚本 `songs.js`、`audios.js` | 构建脚本、旧版曲库、`.bak` |
| `assets\img\` | 运行时图片 `hero.jpg`、`bg_*.jpg` | 未压缩原图、参考图、生成废稿 |
| `文档\` | 三份 MD + `截图\` | 过程稿、旧版说明、过期截图、调试页 |

新增文件先判断「页面运行要不要它」：要 → 进 `assets\js\` 或 `assets\img\` 并在 `index.html` 里引用；不要但值得留 → 放 `文档\`；其余不留。

### 7.2 移动或改名要同步三条引用链

1. `index.html` 的 `<script src>`、`<img src>`、CSS `url()`；
2. `assets\js\songs.js`、`audios.js` 里的 `assets/img/bg_*.jpg`（1304 + 12 处，重新生成曲库也要用这个前缀）；
3. 三份 MD 的路径描述与目录树。

自检：`node --check` 两个 js；`index.html` 里每个相对路径 `Test-Path` 为真；headless 开封面页与游戏页，控制台无 `404` / `Failed to load`。

### 7.3 每次收尾固定动作（桑榆的习惯）

1. **删临时**：探针 / 自测页、过程截图、`.log` / `.err`、调试脚本，一律删除。
2. **删备份**：`旧版\`、`*_v1 / _v2 / _old / _bak`、副本、新建文件夹，不影响运行就删。
3. **先查再删**：不确定的文件先 grep 引用，确认 html / js / 文档都没用到再删，删完复查页面能打开。
4. **临时文件不落项目目录**：调试产物放 `%TEMP%` 或会话工作区。
5. **留痕**：整理完在 `文档\功能实现与修改记录.md` 末尾记一条（删了什么、为什么、留了什么），结构有变同步更新第 6 节目录树。

### 7.4 部署前提

部署只需 `index.html` + `assets\`，相对位置不变；`README.md`、`文档\` 不打包。