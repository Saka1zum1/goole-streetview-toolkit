# Google Street View Toolkit 技术文档

本文描述当前仓库的结构、运行模型、各板块职责与实现位置，作为后续开发的入口。页面内部对象、相机和瓦片路径见 [google-street-view-internals.md](google-street-view-internals.md)。对比模式对照 Kakao 路景见 [kakao-street-view-compare.md](kakao-street-view-compare.md)。

脚本版本以 `src/userscript-header.js` 的 `@version` 为准（当前 `3.0.0`）。`npm run build` 会把同一版本写回 `package.json`，避免发版只改一处。

## 1. 项目定位

本项目是运行在 Google Maps 上的 Tampermonkey / Violentmonkey 用户脚本。它在页面 `document-start` 注入，补齐街景拍摄时间、全景下载、覆盖层样式与过滤、历史对比、Map Making App 导入、短链复制、小地图测距等能力。

交付物是单个 IIFE 用户脚本，没有独立后端。持久化走油猴 `GM_setValue` / `GM_getValue`。跨域 GET 走共用的 `gmRequest()`（内部调用 `GM_xmlhttpRequest`），下载走 `GM_download`，剪贴板走 `GM_setClipboard`。

## 2. 仓库结构

```text
goole-streetview-toolkit/
├── src/                          源码模块（开发时只改这里）
│   ├── userscript-header.js      油猴元数据
│   ├── config.js                 默认配置、覆盖层预设、配置合并
│   ├── state.js                  全局状态与 document-start 钩子启动
│   ├── utils.js                  短提示、共用请求、面板定位
│   ├── ui/
│   │   ├── icons.js              SVG 图标与按钮图标 URL
│   │   ├── settings.js           设置面板、快捷键、设置页 Pegman 动画
│   │   ├── buttons.js            标题栏探测/下载按钮、代数与海拔
│   │   └── styles.js             全部 GM_addStyle 样式
│   ├── mma.js                    Map Making App 与 URL 解析
│   ├── pano.js                   全景元数据、时间二分、瓦片下载、时区
│   ├── report.js                 短链、更新报告、页面侧按钮
│   ├── minimap/
│   │   ├── zoom.js               小地图最小缩放绕过
│   │   └── measure.js            小地图右键菜单与测距
│   ├── coverage/
│   │   ├── hooks.js              Worker / sxforms / Pzb / POI / 路名钩子
│   │   ├── bar.js                覆盖层工具条与小地图瓦片栈
│   │   └── style.js              覆盖层样式面板与油猴菜单
│   ├── pegman.js                 Pegman 皮肤替换与选择器
│   ├── maps-hooks.js             JSON.parse / fetch 页面钩子
│   ├── compare/
│   │   ├── session.js            对比会话数据与 HUD 按钮
│   │   ├── renderer.js           对比 WebGL 瓦片引擎
│   │   └── lifecycle.js          查看器定位、进出对比、跟随行走
│   └── boot.js                   页面加载、轮询、快捷键
├── scripts/build.js              按固定顺序拼接模块
├── dist/google-streetview-toolkit.user.js   构建产物，安装此文件
├── docs/                         技术文档
├── package.json                  npm run build / watch
└── README.md                     构建说明
```

源码模块没有 `import` / `export`。`scripts/build.js` 按 `MODULES` 数组顺序拼接（`ui/icons.js` 在 `state.js` 之前），再包进：

```js
(function() {
  // concatenated modules
})();
```

拼接后所有函数声明处于同一作用域，可以互相调用。`function` 声明会提升；`let` / `const` 与顶层立即执行语句必须保持现有顺序。

当前构建写入 `dist/google-streetview-toolkit.user.js`，同步 `package.json` 版本，并自动执行 `node --check`。改 `src/` 后必须执行 `npm run build`，否则安装文件不会更新。`npm run watch` 监听 `src/` 并自动重建。

## 3. 运行模型

### 3.1 启动时序

```mermaid
flowchart TD
  header[userscript-header] --> config[config.js]
  config --> icons[ui/icons.js]
  icons --> state[state.js]
  state --> earlyHooks[document-start hooks]
  earlyHooks --> modules[feature modules]
  modules --> boot[boot.js]
  boot --> styles[ui/styles.js]
  boot --> pageLoad[onPageLoad]
  boot --> poll[200ms poll]
```

`state.js` 在脚本加载当下立刻执行：

1. `loadMergedConfig()` 读 `PANO_DETECTIVE_CONFIG`
2. `installCoverageStyleWorkerHook()` 包装地图 Worker
3. `installMinimapMinZoomBypass()` 拦截脚本插入以改写小地图缩放
4. `installMinimapCoverageTileHook()` 注入小地图瓦片钩子
5. `loadToolkitLibs()` 异步拉取农历、时区库；弹窗与短提示由自定义 `svtDialog()` / `showToast()` UI 提供
6. `installStereoRoadLabelHook()` / `installStreetViewPoiHook()`

`maps-hooks.js` 在模块求值时改写 `unsafeWindow.JSON.parse` 与 `unsafeWindow.fetch`。

`boot.js` 在 `window.load` 后调用 `onPageLoad()`，观察 `SCENE_FOOTER`（`[role='contentinfo']`），在导航出现时挂载标题栏按钮、设置、保存、报告按钮，并同步对比会话。另有 200ms 轮询：补装覆盖层钩子、刷新小地图、同步 Pegman、按 URL `panoId` 拉取 `LOCATION`。

### 3.2 全局状态

| 符号 | 位置 | 含义 |
|---|---|---|
| `CONFIG` | `src/state.js` | 合并后的用户配置，保存设置后会整体替换 |
| `LOCATION` | `src/state.js` | 当前全景解析结果，由 `parseMeta()` 生成 |
| `currentPano` | `src/state.js` | 轮询到的当前 panoId |
| `panoType` | `src/state.js` | `2` 官方全景，`10` 第三方全景 |
| `formattedTime` / `capturePano` | `src/state.js` | 最近一次精确拍摄时间及其 panoId |
| `previousMapId` / `previousTags` / `preferTagKeys` | `src/state.js` | MMA 最近地图与标签偏好 |
| `metadataCache` 等 | `src/state.js` | 元数据与更新查询缓存 |
| `compareOn` 等 | `src/compare/session.js` | 对比模式状态 |
| `minimapMeasureState` | `src/minimap/measure.js` | 小地图测距状态 |
| `MWSTMM_STATE` | `src/mma.js` | MMA 最近地图列表 |

### 3.3 持久化键

| 键 | 写入位置 | 内容 |
|---|---|---|
| `PANO_DETECTIVE_CONFIG` | `config.js` 读取；`settings.js`、`coverage/hooks.js`、`pegman.js` 写入 | 全部用户配置，含 `COVERAGE_STYLE`、`KEYBINDS`、`PEGMAN_STYLE` |
| `mwstmm_state` | `mma.js` | MMA 最近地图 |
| `previousMapId` | `mma.js` | 上次导入的地图 ID |
| `previousTags` | `mma.js` | 最近使用标签 |
| `preferTagKeys` | `mma.js` | 标签字段偏好 |

新增配置项时，同时改 `DEFAULT_CONFIG`、`loadMergedConfig()`、设置面板读写，以及对应消费模块。

### 3.4 外部依赖与服务

| 依赖 | 用途 | 加载位置 |
|---|---|---|
| 自定义 `svtDialog()` / `svt-toast` | 对话框、下载进度、报告结果 | `utils.js`、`ui/styles.js` |
| chinese-lunar 0.1.4 | 农历日期格式 | 同上 |
| browser-geo-tz 0.1.0 | 拍摄地时区 | 同上 |
| `maps.googleapis.com` MapsJsInternalService | `GetMetadata` / `SingleImageSearch` | `pano.js` |
| `streetviewpixels-pa.googleapis.com` / `lh3.ggpht.com` | 全景瓦片 | `pano.js`、`compare/renderer.js` |
| `www.google.com/maps/rpc/shorturl` | 短链 | `report.js` |
| `vs-update-map.netlify.app` | 附近更新、更新类型 | `report.js` |
| `nominatim.openstreetmap.org` | OSM 地址回退 | `report.js` |
| `cdn.jsdelivr.net` 国家列表 | 国家英文名 | `report.js` |
| `map-making.app/api` | 地图列表与导入 | `mma.js` |
| `api.open-meteo.com` | 海拔回退 | `pano.js` |
| `maps.gstatic.com/tactile/pegman_v2|v3` | Pegman 精灵图 | `pegman.js` |

`@connect` 目前列出 jsDelivr、Google 与更新地图服务。若新增跨域主机，同步改 `src/userscript-header.js`。

## 4. 板块总表

| 板块 | 核心功能 | 技术栈 | 源码位置 | 页面位置 |
|---|---|---|---|---|
| 构建与元数据 | 拼接模块、同步版本、语法检查、声明匹配与权限 | Node.js `fs` / `child_process`，油猴 header | `scripts/build.js`，`src/userscript-header.js` | 安装 `dist/*.user.js` |
| 配置与状态 | 默认值、合并、全局变量 | JS 对象、GM 存储 | `src/config.js`，`src/state.js` | 无独立 UI |
| 图标 | 按钮 SVG 与 Blob URL | Blob + `URL.createObjectURL` | `src/ui/icons.js` | 无独立 UI |
| 共用工具 | 自定义短提示/弹窗、GET 请求、覆盖条上方定位 | DOM、`GM_xmlhttpRequest` | `src/utils.js` | 页面中央短 toast |
| 设置 | 配置编辑、快捷键、拖动、Pegman 动画、覆盖层与 Pegman | DOM、CSS、Pointer 事件、精灵图动画 | `src/ui/settings.js` | `#svt-settings`，入口 `#settings-btn` |
| 样式 | 全部自定义 UI 外观 | `GM_addStyle`、CSS | `src/ui/styles.js` | 全局 |
| 街景按钮 | 精确时间、下载全景、代数图标、海拔 | DOM、Canvas 拼图、`GM_download` | `src/ui/buttons.js` | 标题栏 `#detect-button` / `#download-button` |
| 全景数据 | 元数据解析、代数判定、时间二分、下载、时区 | Maps 内部 RPC、二分搜索、Canvas | `src/pano.js` | 无独立 UI |
| Map Making App | 列地图、打标签、导入地点、解析 URL | Fetch + API key、模态框 | `src/mma.js` | `#mwstmm-main`、`#svt-map-list` |
| 报告与页面按钮 | 短链、更新报告、隐藏界面 | GM XHR、剪贴板、OSM | `src/report.js` | `#note-btn` |
| 覆盖层钩子 | 过滤、改色、POI、路名 | Worker 包装、protobuf、XHR/fetch/canvas 钩子 | `src/coverage/hooks.js` | 地图瓦片与街景画布 |
| 覆盖层工具条 | All/Official/Unofficial/Off、小地图叠层 | DOM、瓦片 URL 改写 | `src/coverage/bar.js` | `#svt-cov-bar` |
| 覆盖层样式 | 预设、颜色、线宽、预览 | DOM、SVG 预览 | `src/coverage/style.js` | `#svt-cov-panel`，设置 Coverage 分区，油猴菜单 |
| Pegman | 皮肤探测、v2→v3 转换、替换页面 Pegman | MutationObserver、Canvas、`gmRequest` blob | `src/pegman.js` | `#svt-pegman-panel`，设置 Coverage 分区，工具条 Pegman 按钮 |
| 地图运行时钩子 | 按代数换景、隐藏路名/POI、关闭非官方覆盖 | `JSON.parse` / `fetch` 包装 | `src/maps-hooks.js` | Maps 内部响应 |
| 小地图缩放 | 把最小缩放从 10 降到 0 | Script `src` / 插入钩子、源码正则替换 | `src/minimap/zoom.js` | 街景小地图 |
| 小地图测距 | 右键复制坐标、折线/多边形测量、单位跟随设置 | Web Mercator、SVG 叠加、Pointer 事件 | `src/minimap/measure.js` | `#svt-map-ctx`、`#svt-minimap-ruler` |
| 历史对比 | 双日期重叠/分割对比并跟随行走 | WebGL、瓦片金字塔、`view.moveTo` | `src/compare/*` | `#svt-compare-btn`、`#svt-compare-hud` |
| 启动与快捷键 | 挂载 UI、轮询换景、快捷键 | MutationObserver、keydown、定时器 | `src/boot.js` | 全局 |

## 5. 各板块说明

### 5.1 构建与元数据

**位置：** `scripts/build.js`，`src/userscript-header.js`

**功能：**

- 校验模块文件存在
- 读取 header `@version`，必要时写回 `package.json`
- 去掉 BOM，按 `MODULES` 拼接
- 输出可安装用户脚本
- 构建后自动执行 `node --check`

**技术栈：** Node.js 内置模块，无打包器、无转译。

**开发约束：**

- 新模块必须加入 `MODULES`，并放在依赖它的顶层语句之前或之后的正确位置
- 顶层 `let`/`const` 被更早模块在求值期读取时会失败；函数声明可以后置
- 不要给 IIFE 加 `'use strict'`，除非完整回归现有钩子
- 改匹配规则、`@grant`、`@connect` 只动 header
- 发版只改 `src/userscript-header.js` 的 `@version`，构建会同步 `package.json`

### 5.2 配置与状态

**位置：** `src/config.js`，`src/state.js`

**功能：**

- `DEFAULT_CONFIG`：日期时间格式、测时精度、搜索半径、单位、MMA、覆盖层、叠加层、Pegman、快捷键
- `DEFAULT_COVERAGE_STYLE`、`COVERAGE_STYLE_PRESETS`、`COVERAGE_COLOR_SCHEMES`、`SV_CC_FILTERS`
- `loadMergedConfig()` 深合并覆盖层样式，并迁移旧的路名字段
- 启动早期钩子，保存代数国家表、月份名

**技术栈：** 普通 JS 对象，`GM_getValue`。

**开发方向：** 配置继续集中在 `config.js`。运行时缓存与 DOM 引用留在 `state.js`。不要把 UI 逻辑或 SVG 图标塞回这两个文件。

### 5.3 图标

**位置：** `src/ui/icons.js`

**功能：** 保存探测、下载、MMA、报告、设置按钮的 SVG，以及 `svgToUrl()` 生成的 Blob URL。

**技术栈：** `Blob` + `URL.createObjectURL`。

**开发方向：** 新按钮图标继续放这里。该模块必须留在首次使用之前；当前构建顺序是 `config.js` 之后、`state.js` 之前。`const` 图标 URL 不会提升，不能被更早的顶层语句读取。

### 5.4 共用工具

**位置：** `src/utils.js`

**功能：**

- `showToast(title, timer)` 统一短提示
- `gmRequest({ method, url, responseType })` 包装 `GM_xmlhttpRequest`，默认 `GET`，成功时返回完整响应对象
- `placePanelAboveCoverageBar(panel)` 把面板放到 `#svt-cov-bar` 上方居中，并限制在视口内

**失败语义：** `gmRequest` 只在网络错误或调用抛错时 reject。HTTP 状态、JSON 解析、blob 回退仍由各调用点处理：

| 调用点 | 失败语义 |
|---|---|
| `pano.js` `loadToolkitLibs()` | 吞掉错误，继续启动 |
| `report.js` `getShortUrl()` | reject 字符串 |
| `report.js` `getCountryName()` | 返回 `Unknown` |
| `report.js` `queryByLocation()` / `checkUpdateTypes()` | 抛出解析或网络错误 |
| `pegman.js` `fetchPegmanBlob()` | 非 2xx 失败；GM 调用失败时回退 `fetch` |

**技术栈：** 自定义 `svtDialog()` DOM 弹窗与 `GM_xmlhttpRequest`。弹窗和提示位于顶部居中，不创建虚化背景；采用小型单行面板，文字、图标与操作保持紧凑排列。下载画质、loading、更新报告等使用统一面板外观。

**开发方向：** 新的跨域 GET 走 `gmRequest`，并保留该调用点原有失败语义。短成功/失败提示走 `showToast`；需要交互、loading 或定时关闭的提示统一走 `svtDialog()`。

### 5.5 设置面板

**位置：** `src/ui/settings.js`  
**样式：** `src/ui/styles.js` 中 `#svt-settings`  
**入口：** 街景页 `#settings-btn`，或油猴菜单 `Toolkit Settings`

**功能分区：**

| 分区 | `data-section` | 配置键 |
|---|---|---|
| Chronograph | `chrono` | `DATE_FORMAT`，`TIME_FORMAT` |
| Measure | `measure` | `ACCURACY`，`SEARCH_RADIUS`，`LENGTH_UNITS` |
| Integration | `integration` | `MAP_MAKING_API_KEY`，`NUMBER_OF_RECENT_MAPS`，`FULL_CHECK`，`NEARBY_CHECK`，`OSM_ADDRESS` |
| Overlay | `overlay` | `ROAD_NAME_LABELS_VISIBILITY`，`ROAD_NAME_LABELS_3D_VISIBILITY`，`POI_VISIBILITY` |
| Coverage | `coverage` | `UNOFFICIAL_COVERAGE`，`COVERAGE_PREFERENCE`，`COVERAGE_STYLE`（含 `filter` 与线型），`PEGMAN_STYLE` |
| Keybinds | `keybinds` | `KEYBINDS` |
| Promotion | `promotion` | 静态推广卡片，无持久化配置 |

面板可拖动。打开时 Pegman 默认缓慢旋转；点击面板后播放 dangling → dropping → rotating。dropping 用 `requestAnimationFrame` 做竖直下落，结束姿态对齐 rotating 第 0 帧。

快捷键匹配函数 `matchKeybind()` 同时给设置页捕获和 `boot.js` 使用。捕获快捷键期间，`#svt-settings.__svtBindCapture` 会挡住全局快捷键。

**技术栈：** 原生 DOM 字符串模板、Pointer/Mouse 拖动、CSS 动画、Pegman 精灵探测。

保存或恢复默认后，设置面板会调用 `applyCoverageRuntime()`、`savePegmanStyle()`，并在测距进行中时 `scheduleMinimapMeasureRedraw()`，让单位切换立即反映到小地图尺子。覆盖层样式表单与 `#svt-cov-panel` 共用 `coverageStyleFormHtml()` / `fillCoverageStyleForm()` / `readCoverageStyleForm()`，字段用 `data-cov` / `data-cov-preset`，避免两处 ID 冲突。

设置面板限制在视口内并固定内容区高度，不同分区切换保持一致；主内容区使用与面板统一的自定义滚动条。设置内的原生 `select` 会由 `enhanceSettingsSelects()` 增强为面板风格的触发器与选项列表，复选框沿用 `.svt-set-switch`。Coverage board 不再包含 Coverage style settings。修改 Pegman 下拉框只更新 `svt-set-pegman` 的预览皮肤与动画，不保存配置、不改写页面原生 Pegman，也不再绑定面板内所有点击事件触发动画。Pointer move 触发 dangling 的方向脉冲：向左使用下一帧方向，向右使用上一帧方向；鼠标位移幅度映射为每次脉冲播放的帧数。动画从位图中间帧向目标方向播放到该幅度对应帧（并限制在可播放边界且跳过位图最后一帧），倒放回中间帧，再自动向相反方向播放相同幅度并倒回中间帧。新的 pointer position 重新触发脉冲；只有 drag-end 撓放一次 dropping，随后恢复默认 rotating。拖拽期间保持面板可见并禁用弹起动画。Integration 的 MapMaking API key 使用自定义 eye open/close SVG 切换已保存值的显示/隐藏。

Promotion 分区以设置面板同款深色卡片展示 Useful Tools & Sites，包括外部工具/favicon、标题与描述；链接使用新标签页打开。dangling 的位移灵敏度采用较低像素阈值与较短冷却，并按约每 4px 一帧映射鼠标位移，避免大幅度位移时摆幅不足。

设置面板包含一个缓慢沿外框外侧逆时针爬行的蜗牛动画组件，从右上角外侧开始，使用 Discord emoji 资源。资源图自身朝向 270°（正西）；动画按西、南、东、北四段切换基准方向，并对齐面板四角，周期为 96 秒以降低速度。蜗牛使用 fixed 定位轨道持续计算面板矩形，默认可见且拖拽期间与拖拽结束后均随面板实时更新位置，不受 shell overflow 裁剪；该组件不参与拖拽或表单交互。

自定义弹窗移除 `svt-dialog-actions`及 confirm/cancel 控件，普通弹窗在默认 3500ms 后自动淡出并移除；loading 弹窗仍由调用方通过 `svtCloseDialogs()` 显式关闭。弹窗入场采用向上弹出动画，离场采用向上淡出。

Download Panorama 使用独立的 `#svt-download-panel`，不复用 `svt-dialog`。面板采用设置面板的深色 HUD、边框装饰、圆角、标题与主次按钮体系，提供画质选择及取消/下载操作。

主地图入口仍然保留：`#svt-cov-bar` 的过滤按钮、Style、Pegman。

**开发方向：** 新设置项先加配置键，再加 pane 字段和 `fillSettingsForm` / `readSettingsForm`。覆盖层样式不要再复制一套保存逻辑。

### 5.6 样式

**位置：** `src/ui/styles.js`

**功能：** 一次 `GM_addStyle` 注入全部自定义 UI。

**主要选择器：**

| 选择器 | 对应板块 |
|---|---|
| `#note-btn` `#settings-btn` `#mwstmm-main` | 街景页右侧按钮 |
| `.svt-modal` `#svt-map-list` | MMA 地图列表模态框与自定义控件 |
| `.svt-dialog` `.svt-toast` | 自定义弹窗与短提示外观 |
| `#svt-compare-*` `#svt-slider` `#svt-divider` | 对比 HUD |
| `#svt-cov-bar` `#svt-cov-panel` `#svt-cov-toast` | 覆盖层工具条与样式面板 |
| `#svt-pegman-panel` | Pegman 选择器 |
| `#svt-map-ctx` `#svt-minimap-ruler` | 小地图菜单与测距 |
| `#svt-settings` `.svt-set-covstyle` | 设置面板与其中的覆盖层样式表单 |

`#svt-cov-bar` 的 `z-index` 是 `10050`。`#svt-cov-panel`、`#svt-pegman-panel`、`#svt-cov-toast` 是 `10080`。`#svt-settings` 是 `100050`。

**开发方向：** 新 UI 继续用 `svt-` 前缀。改布局时同时核对桌面与窄屏。样式文件只放 CSS，不放逻辑。

### 5.7 街景标题栏按钮

**位置：** `src/ui/buttons.js`  
**依赖：** `src/pano.js`，`src/report.js` 的 `addButtonHoverEffect()`

**功能：**

- `#detect-button`：按当前年月做 `SingleImageSearch` 二分，得到拍摄时间，换成当地时间后写回日期节点
- `#download-button`：选择 zoom 1–5，按瓦片拼 Canvas，再 `GM_download`
- `updateAltitudeNGeneration()`：替换 Google 标志为代数图标，并显示海拔

按钮锚点是顶部常量 `TITLECARD_SETTINGS`、`TITLECARD_SPOTLIGHT`、`TITLECARD_DATE_SELECTORS`、`TITLECARD_LOGO`、`TITLECARD_ALTITUDE`。`MutationObserver` 在标题栏重绘后重新挂载。

**技术栈：** DOM，Canvas 2D，自定义弹窗。

**开发方向：** Google 改标题栏 `jsaction` 或日期节点类名时，优先改这里的选择器常量。下载文件名依赖 `LOCATION` 与可选的 `formattedTime`。

### 5.8 全景数据

**位置：** `src/pano.js`

**功能：**

- `parseMeta()`：从 `GetMetadata` 抽出坐标、日期、地址、历史、links、代数、标签字段
- `getGeneration()`：按影像高度、国家、日期判定 Gen1–Gen4 / BadCam / Gen2/3
- `fetchGooglePanorama()` / `fetchGooglePanoramaSync()`：异步 `fetch` 与同步 XHR 调用内部 RPC
- `binarySearch()`：在月份时间窗内搜索精确拍摄时刻
- `downloadPanoramaImage()`：下载 512px 瓦片并拼接；`panoType === 10` 走 `lh3.ggpht.com`
- `getLocal()`：GeoTZ，失败则回退 wheretheiss
- `loadToolkitLibs()`：通过 `gmRequest()` + `eval` 注入第三方库

**技术栈：** JSON protobuf RPC，Canvas，第三方时区/农历库。

**开发方向：** 元数据路径以 [google-street-view-internals.md](google-street-view-internals.md) 为准。`GetMetadata` 有缓存，`SingleImageSearch` 没有。同步 XHR 只给 `maps-hooks.js` 的 `JSON.parse` 钩子使用，不要在主线程新路径上扩大同步请求。

### 5.9 Map Making App

**位置：** `src/mma.js`

**功能：**

- `extractParams()`：从 Maps URL 取 lat、lng、panoId、fov、heading、tilt。这是全脚本识别当前街景的共用入口
- 用 `CONFIG.MAP_MAKING_API_KEY` 请求 `https://map-making.app/api`
- 展示最近地图、标签输入，把当前点导入选中地图
- `addSettingsButtonToPage()` 创建 `#settings-btn`

**页面位置：** 街景容器 `STREETVIEW_PAGE_HOST`（`.UL7Qtf`）右上 `#mwstmm-main`。侧栏出现时用 `MAPS_SIDE_PANEL` 调整按钮位置。

**技术栈：** Fetch，GM 存储，模态 DOM。

**开发方向：** URL 形态变化时先修 `extractParams()`，它同时影响短链、对比、轮询和 MMA 导入。API key 仍由用户在设置 Integration 中填写。

### 5.10 报告、短链与页面按钮

**位置：** `src/report.js`

**功能：**

- `getShortUrl()`：调用 Google shorturl RPC
- `generateUpdateReportText()`：拼 Discord 风格更新报告并复制。可选全量类型检查、附近更新、OSM 地址回退
- `#note-btn` 生成报告；`#mwstmm-main` 打开 MMA
- `toggleElementHidden()`：快捷键隐藏 Maps 与工具条 UI
- `waitForElement()`：`boot.js` 等待页脚

**技术栈：** `gmRequest()`，Nominatim，jsDelivr 国家表，自定义弹窗。

**开发方向：** 报告文案格式已被下游 Discord 流程使用，改字段顺序前先确认兼容。OSM 只在配置打开或元数据缺国家/地区时使用。

### 5.11 覆盖层钩子

**位置：** `src/coverage/hooks.js`

这是对 Google 地图内核侵入最深的板块。三条管道必须分开维护：

| 管道 | 作用 | 实现 |
|---|---|---|
| 样式 | 改覆盖线、非官方轨迹、区域、Photosphere 的颜色和宽度 | Worker 内拦截 `/maps/vt/sxforms`，解析并重写 protobuf |
| 过滤 | All / Official / Unofficial / Off | Worker 改写瓦片 URL 的 `cc`；页面侧包装 `window._` 上的 Pzb / layer spec 函数，改 `svv` 层 |
| 叠加层开关 | 路名、3D 路名、POI | `JSON.parse` 清路名/POI 字段；XHR/fetch 把 `immersive-augmentations` 瓦片置空；Canvas/WebGL 跳过 3D 路名绘制 |

Worker 包装流程：

1. 页面脚本替换 `window.Worker`
2. 名称匹配 `mc*` / `vtw` / `mapcore` 等的 Worker 改为 blob 启动脚本
3. blob 内同步拉取原 Worker 脚本，eval 前替换 `location.href`
4. 拦截 fetch/XHR，按 `CFG.filter` 改 `2ssvv` 请求，按样式配置 patch sxforms
5. 配置变更通过 `worker.postMessage({ __svtCoverageCfg })` 广播

样式保存后，若 sxforms 键变化，会提示刷新地图。过滤可即时生效。

**技术栈：** Trusted Types、Blob Worker、protobuf varint、`unsafeWindow`、Canvas/WebGL prototype hook。

**开发方向：**

- 不要为了改底图去替换 `2ssvv` 合成瓦片正文，这会同时打坏过滤和样式
- Google 重编号 sxforms group/tag 后，先核对本文件中的 `GROUP_*` / `TAG_*` 常量
- Pzb 函数靠源码特征识别，不靠 `_.pzb` 这类会变的名字
- 页面钩子必须幂等，轮询会重复调用 `installCoverageStyleWorkerHook()`

### 5.12 覆盖层工具条与小地图叠层

**位置：** `src/coverage/bar.js`  
**样式：** `#svt-cov-bar`

**功能：**

- 在覆盖图例卡片上方显示 All / Official / Unofficial / Off、Style、Pegman
- 图例关闭或街景小地图 “Show images” 关闭时隐藏工具条
- 非默认样式时，把小地图 `2ssvv + Roadmap` 瓦片拆成底图、标签、覆盖线三层叠放
- `refreshStreetViewCoverageLayer()` 通过开关图例迫使 Maps 重跑覆盖层

**技术栈：** DOM 定位、页面脚本注入、`img` src / CSS background 改写。

图例、小地图 tip、显示影像开关、Pegman 按钮和街景关闭按钮的选择器集中在文件顶部：`COVERAGE_LEGEND_*`、`MINIMAP_*`、`PEGMAN_BUTTON`、`STREETVIEW_CLOSE`。

**开发方向：** 工具条锚点依赖图例卡片几何位置。中英文 `aria-label` 都要保留。小地图瓦片常见 `!4i128`，坐标换算不要假设 256px。Google 改类名时先改顶部常量。

### 5.13 覆盖层样式面板

**位置：** `src/coverage/style.js`  
**样式：** `#svt-cov-panel`，保存后 `#svt-cov-toast`

**功能：** 预设、配色方案、官方线、非官方虚线、Photosphere、低缩放区域、是否应用到卫星/暗色主题。面板配色已重置为中性色/Google 蓝方案（仅配色调整），顶部可拖动，打开时默认位于 `#svt-cov-bar` 上方居中，`z-index` 为 `10080`，高于工具条的 `10050`。保存写入 `CONFIG.COVERAGE_STYLE`。

**入口：** 工具条 Style，设置面板 Coverage 分区，或油猴菜单 `Coverage Layer Style & Filter`。

**技术栈：** DOM 表单，SVG 预览。表单 HTML 与设置面板共用。

**开发方向：** 新样式字段要同时进入 `DEFAULT_COVERAGE_STYLE`、`sxformsStyleKey()`、Worker `patchSxforms()`、小地图 `minimapCoverageStyleParam()` 和共用表单。

### 5.14 Pegman

**位置：** `src/pegman.js`  
**样式：** `#svt-pegman-panel`，工具条缩略图

**功能：**

- 维护内置皮肤表，并从 `JSON.parse` 钩子接收页面下发的 `pegman_v3` 目录
- 探测 v3 / v2 资源；v2 精灵用 Canvas 转成 v3 布局
- 替换页面 Pegman 图片与 CSS，跳过工具条、选择器、设置面板自身
- 选择器写入 `CONFIG.PEGMAN_STYLE`

`auto` 表示不覆盖，跟随 Google 当前皮肤。

选择器面板配色已重置为中性色/Google 蓝方案（仅配色调整），顶部可拖动，打开时默认位于 `#svt-cov-bar` 上方居中，`z-index` 为 `10080`。页面 Pegman 节点选择器集中在 `PEGMAN_PAGE_NODES` 与 `PEGMAN_RUNWAY` 等常量。

**入口：** 工具条 Pegman，或设置面板 Coverage 分区的 Pegman 下拉框。

**技术栈：** MutationObserver，Canvas，`gmRequest()` blob，CSS `background-position` 动画。

**开发方向：** v2 与 v3 帧尺寸不同，设置页动画和页面替换都要走 `pegmanResolvedIsV2()`。新增皮肤先补 `PEGMAN_SKINS` 与资源探测，不要只改选择器 UI。

### 5.15 地图运行时钩子

**位置：** `src/maps-hooks.js`

**功能：**

- `JSON.parse`：
  - 街景元数据响应中按配置清除路名、POI
  - 记录 Pegman 目录
  - `COVERAGE_PREFERENCE !== 0` 时，按代数替换当前全景
- `fetch`：`UNOFFICIAL_COVERAGE === false` 时改写 `batchexecute?rpcids=hspqX` 请求体，去掉非官方覆盖

**技术栈：** `unsafeWindow` 猴子补丁，同步 `GetMetadata`。

**开发方向：** 这些钩子运行在页面主世界，必须继续用 `unsafeWindow`。代数替换会额外打同步 RPC，只在用户明确选择偏好时启用。响应结构变化时用真实 `GetMetadata` 样本核对路径，不要靠压缩后的函数名。

### 5.16 小地图缩放

**位置：** `src/minimap/zoom.js`

**功能：** 在小地图相关脚本插入 DOM 前拉取源码，把最小缩放判断从 10 改成 `MINIMAP_MIN_ZOOM`（当前为 0）。同时处理 `HTMLScriptElement.src`、`appendChild`、`insertBefore`。

**技术栈：** prototype setter hook，同步 XHR，正则回写。

**开发方向：** Google 若改压缩后的缩放判断形态，先更新 `patchMinimapZoomSource()` 的正则，保持“匹配失败则原样放行”。

### 5.17 小地图测距与右键菜单

**位置：** `src/minimap/measure.js`  
**样式：** `#svt-map-ctx`，`#svt-minimap-ruler`

**功能：**

- 街景小地图右键：复制经纬度，或开始测距
- 测距交互对齐 Maps 尺子：点击加点、拖顶点、点起点闭合、显示分段距离、总长，闭合后显示面积
- 用当前小地图瓦片把指针位置投到经纬度；平移/缩放时重投影
- 显示单位跟随 `CONFIG.LENGTH_UNITS`：主单位在前，另一套单位保留在括号中。分段标签只显示当前主单位

坐标换算考虑 `!4i128` 这类更密的瓦片网格。测距 UI 挂在小地图宿主上，小地图收起或离开街景时由 `syncMinimapMeasureLifecycle()` 拆除。小地图宿主、瓦片图、展开按钮和右键目标选择器集中在文件顶部 `MINIMAP_*` 常量。

**技术栈：** Web Mercator，球面距离/面积，SVG overlay，Pointer 事件，`GM_setClipboard`。

**开发方向：** 右键菜单依赖 `MINIMAP_HOST` 等小地图节点。测距期间不要 `preventDefault` 滚轮。面积与距离半径使用 Google 同款 `6378137`。改单位只改格式化函数，不要改测地线计算或点击/拖拽交互。

### 5.18 历史对比

**位置：**

- `src/compare/session.js`：会话数据、日期标签、对比按钮与 “See more dates” 辅助按钮
- `src/compare/renderer.js`：瓦片金字塔、WebGL 球面绘制、HUD、滑杆
- `src/compare/lifecycle.js`：查找查看器、进出对比、跟随行走、快捷键退出

**页面位置：** `#svt-compare-btn`、`#svt-sheet-btn` 放在 `document.body`，按 `COMPARE_CHROME_BAR` + `COMPARE_CLOSE_BTN`（`.cE0Abd button.zmX2Df`）的视口坐标定位，避免被右上角关闭按钮挤掉。对比层是 `#svt-compare-view` / `#svt-compare-hud`。时间轴日期按钮使用 `TIMELINE_DATE_BUTTON`。

**功能：**

- 打开 “See more dates” 后出现对比入口
- 一侧始终是 Google 当前街景，另一侧是用户选的历史日期；走到没有该日期的点时，改用该点最接近的日期
- 重叠模式用分割线，分割模式左右各半
- 本侧不新建相机，每帧读取 Google 查看器 `camera.get()`
- 行走通过 `view.moveTo(camera, content, null, flow)`，与时间轴同一条路径
- 实时半边露出原生 canvas，以保留地面箭头；历史半边由自绘 WebGL canvas 覆盖

**技术栈：** WebGL，`fetch` + `createImageBitmap`，结构识别 `window._` 查看器，参考 Kakao 单相机叠层思路。

**开发方向：**

- 继续用结构识别查看器、相机、flow，不要写死 `_.im` 这类会变的名字
- 对比中不要调用会拆掉箭头层的捷径导航
- 时间轴 `TIMELINE_DATE_BUTTON` 在换景时会短暂消失，生命周期里已有宽限，不要在 miss 的第一帧拆除会话
- 渲染细节以两份 internals 文档为准

### 5.19 启动、轮询与快捷键

**位置：** `src/boot.js`

**功能：**

- 挂载街景按钮
- 200ms 同步覆盖层、Pegman、测距、对比、当前全景
- 默认快捷键：
  - `Shift+Z` 导入到上次 MMA 地图
  - `X` 焦点辅助线
  - `H` 隐藏界面
  - `C` 复制短链
  - `V` 生成更新报告
- 对比中 `Escape` 退出对比

焦点辅助线是全屏 canvas，画两条对角分割线。

**开发方向：** 新的全局快捷键先加入 `KEYBIND_ACTIONS` 与 `DEFAULT_CONFIG.KEYBINDS`，再在 `onKeyDown` 处理。输入框、文本域、设置页捕获期间不要抢键。

## 6. 页面挂钩一览

| 挂钩 | 安装位置 | 目的 |
|---|---|---|
| `window.Worker` | `coverage/hooks.js` | 覆盖层样式与过滤 |
| `window._` 上的 Pzb / layer spec | `coverage/hooks.js` | 主地图 `svv` 过滤 |
| `JSON.parse` | `maps-hooks.js` | 路名、POI、Pegman 目录、代数偏好 |
| `fetch` | `maps-hooks.js`，`coverage/hooks.js` | 非官方覆盖、POI 瓦片 |
| `XMLHttpRequest` | `coverage/hooks.js` | POI 瓦片 |
| Canvas / WebGL `draw*` | `coverage/hooks.js` | 3D 路名 |
| Script `src` / `appendChild` | `minimap/zoom.js` | 小地图最小缩放 |
| 小地图 `img` | `coverage/bar.js` 注入页钩子 | 自定义覆盖线叠层 |
| `contextmenu` | `minimap/measure.js` | 小地图菜单 |
| 查看器 `prototype.io` | `compare/lifecycle.js` | 捕获街景查看器类 |

这些挂钩都有安装标记，允许轮询重复调用。新增挂钩时同样做成幂等。

## 7. 开发约定

1. 只改 `src/`，然后 `npm run build`。不要手改 `dist/google-streetview-toolkit.user.js`。
2. 新功能放进现有板块；只有出现新的页面表面或新的运行时管道时才加模块，并更新 `MODULES`。
3. 共用能力优先复用：`extractParams()`、`fetchGooglePanorama()`、`parseMeta()`、`showToast()`、`gmRequest()`、`matchKeybind()`、`getCoverageStyleConfig()`、`coverageStyleFormHtml()`。
4. 注释用简洁英文。用户可见文案目前以英文为主；匹配 Google 中文界面时保留中文 `aria-label`。
5. Google DOM 选择器放在各板块顶部常量区。选择器失效时，用结构和 `jsaction` 重新定位，并改对应常量。
6. 覆盖层、对比、小地图三条渲染路径不要互相替换对方的瓦片正文。
7. `npm run build` 已自动执行 `node --check`。功能验证必须在已安装脚本的 Google Maps 街景页进行：设置保存、探测时间、下载、MMA、报告、覆盖过滤与样式、Pegman、小地图缩放/测距、历史对比与行走。

## 8. 后续开发方向

按收益和风险排列，供排期参考。实施前先确认对应板块的挂钩仍然有效。

### 8.1 稳定性

- 给 `extractParams()`、`parseMeta()`、覆盖层 URL 改写、小地图坐标换算补固定样本测试。这些函数一变，多个板块会一起失效。
- 标题栏、图例、小地图、对比关闭按钮等 Google DOM 选择器已收到各板块顶部常量区。后续若再发现散落字符串，继续收口到对应常量。

### 8.2 结构

- `coverage/hooks.js` 同时承担 Worker 启动、protobuf 改写、POI、路名。后续可按“Worker 引导 / sxforms / 过滤 / 叠加层”再拆，但拼接顺序和 `buildCoverageWorkerBootstrap.toString()` 注入方式不能破。
- `compare/renderer.js` 已是最大模块。HUD 与 WebGL 可以再拆，但 `compare*` 状态仍需留在同一 IIFE。

### 8.3 功能

- 对比模式可继续补齐日期缺失、第三方 `panoType === 10`、以及退出后按钮回收的边界。
- 更新报告依赖外部 Netlify 服务。若服务字段变化，只改 `report.js` 的查询与展示。

### 8.4 不建议的方向

- 不要在未做主地图瓦片类型探测前，把 legacy raster/vector 底图重写加回覆盖层管道。相关失败模式见仓库内旧计划记录：把 raster `5e1105` 改成 vector `5e18`，或在覆盖开启时替换 `2ssvv` 合成正文，会同时破坏过滤、样式和小地图。
- 不要引入需要打包器的模块系统，除非同时替换现有拼接构建，并保证 `document-start` 钩子时机不变。
- 不要在对比模式里创建第二套相机去“同步” Google 视角。当前正确模型是跟随主查看器相机。
