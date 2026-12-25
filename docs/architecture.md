# Google Street View Toolkit 技术文档

本文是仓库的开发入口，描述模块结构、运行时、主要 UI 和构建约定。页面内部对象与路径另见 [google-street-view-internals.md](google-street-view-internals.md)，历史对比另见 [kakao-street-view-compare.md](kakao-street-view-compare.md)。

脚本版本以 `src/userscript-header.js` 的 `@version` 为准（当前 `3.0.2`）；构建会同步 `package.json`。

## 1. 项目与交付物

本项目是运行在 Google Maps 的 Tampermonkey / Violentmonkey 用户脚本。源码通过固定顺序拼接为单个 IIFE，无独立后端。持久化使用 `GM_setValue` / `GM_getValue`，跨域请求使用 `gmRequest()`/`GM_xmlhttpRequest`，下载使用 `GM_download`，剪贴板使用 `GM_setClipboard`。

主要能力包括街景拍摄时间、全景下载、覆盖层与 Pegman、自定义小地图、MMA 导入、更新报告、历史对比和快捷键。

## 2. 仓库结构

```text
src/
├── userscript-header.js
├── config.js
├── state.js
├── utils.js
├── ui/
│   ├── icons.js
│   ├── settings.js
│   ├── buttons.js
│   └── styles.js
├── mma.js
├── pano.js
├── report.js
├── pegman.js
├── maps-hooks.js
├── minimap/
├── coverage/
├── compare/
└── boot.js
scripts/build.js
dist/google-streetview-toolkit.user.js
greasyfork/
docs/
```

模块没有 `import` / `export`。`scripts/build.js` 按依赖顺序拼接源码，再执行构建产物语法检查。顶层 `let` / `const` 不会提升，不可被构建顺序较前的顶层语句读取；函数声明可互相调用。

常用命令：

- `npm run build`：生成 `dist/google-streetview-toolkit.user.js`、同步版本并检查语法。
- `npm run watch`：监听源码并重建。

改动 `src/` 后必须重建，否则安装产物不会更新。

## 3. 启动与运行时

`state.js` 在脚本加载时初始化早期状态并安装：

- 合并后的配置与覆盖样式；
- Worker、sxforms、Pzb、POI 和路名钩子；
- 小地图缩放绕过与瓦片钩子；
- 农历、地理时区等外部运行库。

`maps-hooks.js` 在模块求值阶段包装页面的 `JSON.parse` 和 `fetch`。`boot.js` 在页面加载后挂载工具栏、设置、报告与对比入口，并通过轮询同步覆盖、Pegman、全景和小地图状态。

核心运行状态集中在 `state.js`、`compare/*` 与各功能模块；不把 UI 状态写回配置。新增配置项需同步更新 `DEFAULT_CONFIG`、合并迁移、设置表单读写和消费模块。

## 4. 模块职责

| 模块 | 职责 |
|---|---|
| `config.js`、`state.js` | 默认配置、合并迁移、全局状态与 document-start 钩子 |
| `ui/icons.js` | 按钮 SVG 与 Blob URL |
| `ui/settings.js` | 设置面板、分区、快捷键、Pegman 动画、蜗牛及 About/Promotion |
| `ui/buttons.js` | 标题栏探测/下载按钮及独立下载面板 |
| `ui/styles.js` | 用户脚本全部自定义样式 |
| `pano.js` | 全景元数据、拍摄时间、瓦片、时区与下载 |
| `mma.js` | Map Making App 地图、标签与地点导入 |
| `report.js` | 短链、更新报告与页面按钮 |
| `pegman.js` | Pegman 皮肤探测、替换与选择器 |
| `coverage/*` | 覆盖过滤、工具条、颜色与样式面板 |
| `minimap/*` | 小地图缩放、右键菜单与测距 |
| `compare/*` | 历史全景对比、HUD 与跟随 |
| `boot.js` | 页面挂载、轮询、快捷键与生命周期 |

## 5. 持久化

| 键 | 用途 |
|---|---|
| `PANO_DETECTIVE_CONFIG` | 全部用户配置，包括覆盖、快捷键与 Pegman |
| `mwstmm_state` | MMA 最近地图 |
| `previousMapId`、`previousTags`、`preferTagKeys` | MMA 导入偏好 |

## 6. 设置面板

设置面板入口为 `#settings-btn`，主体为 `#svt-settings`。

分区：

- Chronograph：日期、时间格式。
- Measure：精度、搜索半径、单位。
- Integration：MMA API key、最近地图、更新检查与地址回退。
- Overlay：道路标签、POI。
- Coverage：非官方覆盖、覆盖偏好与过滤、Pegman。
- Keybinds：快捷键。
- Promotion：Useful Tools & Sites 卡片。
- About：版本、作者、许可、平台及项目链接。

面板固定内容区高度、限制在视口内，并在分区切换时保持统一高度。控件沿用设置面板深色 HUD 风格。

### 6.1 Pegman 动画

设置页 Pegman 默认 rotating。拖拽面板时播放 dangling，pointer movement 根据水平位移和方向触发脉冲；dangling 以 sprite 中间帧为起点，跳过最后一帧，播放到位移映射帧数后倒回中间帧，再向相反方向播放并返回。drag-end 播放一次 dropping，随后恢复 rotating。

Dragging 不应触发面板 rise/flicker 动画；拖拽结束后更新面板位置及蜗牛轨道。

### 6.2 蜗牛

蜗牛资源使用固定定位轨道沿设置面板外框逆时针缓慢移动。其位置必须从面板矩形实时计算，不能受 shell overflow 裁剪，拖拽和 resize 后仍贴合外框。

### 6.3 API key 与 About

Integration 的 MMA API key 提供 eye open/close SVG 切换。About 分区包含脚本版本、作者、许可证、平台及项目、Greasy Fork、Discord 链接；项目链接指向 `https://github.com/Saka1zum1/goole-streetview-toolkit/`。About 图标由 `aboutIconSvg()` 提供 magnifier、GitHub、Greasy Fork 和 Discord SVG；magnifier logo 使用浅色底座，外部链接保留统一图标与文字布局。

## 7. 弹窗与下载面板

`svtDialog()` / `showToast()` 提供轻量自定义通知；弹窗位于顶部居中，无全屏虚化背景。普通弹窗自动淡出，loading 弹窗由调用方关闭。弹窗不包含统一 actions confirm/cancel。

Download Panorama 是独立的 `#svt-download-panel`，不复用 `svt-dialog`。它采用设置面板相近的深色 HUD、边框装饰、主次按钮和画质选择。

## 8. 地图与覆盖面板配色

`#svt-cov-panel`、`#svt-pegman-panel` 和地图列表使用各自中性色/Google 蓝配色基线，不要求与设置面板完全相同组件实现。

MMA 地图列表面板使用 `svt` 前缀（如 `#svt-map-list`、`.svt-modal`）；不保留面板专用 `mwstmm-map-list` / `mwstmm-modal` 前缀。

## 9. 外部依赖与服务

农历与浏览器地理时区库由 `pano.js` 加载。运行中涉及 Maps 内部 RPC、街景瓦片、短链、更新地图、Nominatim、MMA API、Open-Meteo 与 Pegman sprite。新增跨域主机时同步修改 `userscript-header.js` 的 `@connect` 与跨域请求实现。

项目不依赖 SweetAlert2；若文档或源码残留旧依赖名称，视为待清理项。

## 10. 构建与开发约定

- 新模块加入 `scripts/build.js` 的模块列表，并放置在依赖之前或之后的正确位置。
- 新配置先改 `config.js`，再接设置读写和消费模块。
- 新跨域主机同步改 header 和请求包装。
- 新设置分区同步改导航、pane、图标、读写及文档。
- 面板改动保持现有 ID、固定定位和 z-index 约定，除非有完整迁移。
- 修改源文件后运行 `npm run build`；提交前确认产物与源码一致。
