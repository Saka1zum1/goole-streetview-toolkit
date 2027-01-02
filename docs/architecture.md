# Google Street View Toolkit 技术文档

本文是仓库的开发入口，描述模块结构、运行时、主要 UI 和构建约定。页面内部对象与路径另见 [google-street-view-internals.md](google-street-view-internals.md)，历史对比另见 [kakao-street-view-compare.md](kakao-street-view-compare.md)。

脚本版本以 `src/userscript-header.js` 的 `@version` 为准（当前 `3.0.5.4`）；构建会同步 `package.json`。

## 1. 项目与交付物

本项目是运行在 Google Maps 的 Tampermonkey / Violentmonkey 用户脚本。源码通过固定顺序拼接为单个 IIFE，无独立后端。持久化使用 `GM_setValue` / `GM_getValue`，跨域请求使用 `gmRequest()`/`GM_xmlhttpRequest`，下载使用 `GM_download`，剪贴板使用 `GM_setClipboard`。

主要能力包括街景拍摄时间、全景下载、覆盖层与 Pegman、自定义小地图、MMA 导入、更新报告、浏览历史、历史对比和快捷键。

## 2. 仓库结构

```text
src/
├── userscript-header.js
├── config.js
├── state.js
├── utils.js
├── history.js
├── ui/
│   ├── icons.js
│   ├── settings.js
│   ├── history.js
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
index.html
greasyfork/
docs/
```

模块没有 `import` / `export`。`scripts/build.js` 按依赖顺序拼接源码，再执行构建产物语法检查。顶层 `let` / `const` 不会提升，不可被构建顺序较前的顶层语句读取；函数声明可互相调用。

常用命令：

- `npm run build`：生成 `dist/google-streetview-toolkit.user.js`、同步版本并检查语法。
- `npm run watch`：监听源码并重建。

改动 `src/` 后必须重建，否则安装产物不会更新。仓库根目录的 `index.html` 是 GitHub Pages 预览页，用 Tampermonkey 桩加载构建后的用户脚本，便于在不打开 Google Maps 的情况下查看设置面板、History 和 Pegman 动画。

## 3. 启动与运行时

`state.js` 在脚本加载时初始化早期状态并安装：

- 合并后的配置与覆盖样式；
- Worker、sxforms、Pzb、POI 和路名钩子；
- 小地图缩放绕过与瓦片钩子；
- 农历、地理时区等外部运行库。

`maps-hooks.js` 在模块求值阶段包装页面的 `JSON.parse` 和 `fetch`。`boot.js` 在页面加载后挂载工具栏、设置、报告与对比入口，并通过轮询同步覆盖、Pegman、全景、浏览记录和小地图状态。

核心运行状态集中在 `state.js`、`compare/*` 与各功能模块；不把 UI 状态写回配置。新增配置项需同步更新 `DEFAULT_CONFIG`、合并迁移、设置表单读写和消费模块。

## 4. 模块职责

| 模块 | 职责 |
|---|---|
| `config.js`、`state.js` | 默认配置、合并迁移、全局状态与 document-start 钩子 |
| `ui/icons.js` | 统一图标：`SVT_SVG` 字典与 `svtIcon(name)` 内联 SVG；描边图标用 `currentColor`，hover 由 CSS 控制 |
| `history.js` | 街景浏览记录、收藏、LRU 与紧凑持久化 |
| `ui/settings.js` | 设置面板、分区、快捷键、Pegman 动画、蜗牛及 About（含 Useful tools） |
| `ui/history.js` | History 列表、搜索、批量操作与下载进度 |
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
| `PANO_DETECTIVE_CONFIG` | 全部用户配置，包括覆盖、快捷键、Pegman、历史容量与动画速度 |
| `SVT_HISTORY` | 浏览记录与收藏。`v: 2`，每条只存 `[panoId, seenAt, bookAt]`，时间为秒级时间戳 |
| `SVT_SNAIL` | 开启“保持蜗牛位置”时保存轨道进度与暂停状态 |
| `SVT_SET_SIZE` | 用户调整后的设置面板宽高 |
| `mwstmm_state` | MMA 最近地图 |
| `previousMapId`、`previousTags`、`preferTagKeys` | MMA 导入偏好 |

## 6. 设置面板

设置面板入口为 `#settings-btn`，主体为 `#svt-settings`。

分区（导航一项对应一个 `data-pane`）：

- Chronograph：日期/时间格式、测距精度（秒）。
- Measure：搜索半径、长度单位。
- Data：历史容量与保存时长、复制 metadata 字段。
- Animation：Pegman/蜗牛速度与是否保持蜗牛位置。
- Street View overlay：道路标签、3D 路名、POI、地面导航箭头、地面目标交叉锚点、Geometry cursor，以及导航面板、指南针、街景小地图、搜索栏、版权栏、缩放控件、分享/关闭顶栏、Google logo、Imagery 栏的显示开关。
- Map overlay：非官方覆盖、覆盖偏好与过滤、Pegman 皮肤。
- Core：齿轮图标。开关占用内存或影响实时性能的核心服务：Coverage line filter、Coverage line style customizer、Auto history、Realtime exact time、Minimap zoom unlock、Minimap coverage tiles、Minimap measure、Pegman style replacement、Street View overlay hooks、History compare、Altitude and generation、MMA map prefetch。Realtime exact time 默认关闭；其余默认开启。关闭后对应轮询、Worker 改写、历史写入或对比会话不再运行。部分 document-start 钩子需刷新页面后才完全卸载。
- History：Seen / Bookmark 列表、搜索、批量操作。
- Integration：MMA API key、最近地图、更新检查与地址回退。导航图标为多块拼图。
- Keybinds：快捷键。
- About：版本、作者、许可、平台及项目链接；其下 **Useful tools & sites** 使用四格导航图标，卡片列表不变。

Save configuration 仍播放提交高亮动画并更新状态文案，不再自动关闭面板。`.svt-set-deco` 裁剪扫描线等装饰；`svt-set-scan` 仅在面板内从上到下扫过。设置区内 input、select 与自定义下拉触发器文字居中。dangling 预览不显示 Pegman 底部光圈。

`installStereoRoadLabelHook()` 同时包装 `WebGLRenderingContext` 与 `WebGL2RenderingContext` 的 `drawArrays` / `drawElements` 及其 Instanced 版本。`wrap` 里 `isArrays` 为真时 `count` 取 `arguments[2]`，否则取 `arguments[1]`；当前程序用 `activeProgram`，优先 `CURRENT_PROGRAM`。命中隐藏条件时直接 `return`，不调用原来的 draw。

关闭 3D road name labels 时，非 `drawArrays*` 绘制跳过 `count === 1950 || count === 1962`，以及立体路名箭头阴影那组 12 索引。

关闭 Ground arrow 时，非 `drawArrays*` 跳过 `count === 12 || count === 150`，`drawArrays*` 跳过 `count === 50`（圆盘）和 `count === 6`（箭头）。

关闭 POI 时，若当前程序带 `materialParams_BaseColor` 则跳过该次绘制。

关闭 Ground cross 时分三条：非 `drawArrays*` 且 `count === 6` 时，只有当前程序 `name` 为 `86` 或 `89` 才跳过，不能把所有 `count === 6` 都当成叉号，否则 WebGL2 上的 3D 路名和贴图路名会一起消失；若是路名贴图四边形 `isRoadLabelSpriteDraw`（`drawArrays*` + `TRIANGLE_STRIP` + `count === 4`）则保留；否则当 `count == 4` 且这次绘制既不是叉号轮廓 `isGroundCrossOutlineDraw(..., true)` 也不是叉号填充 `isGroundCrossFan` 时跳过。叉号填充是地面程序上的 `TRIANGLE_FAN`、颜色约为 `[1,1,1,0.4]`；轮廓是同程序 `LINE_LOOP`、颜色约为 `[0,0,0,0.4]`，且 `requireCrossMatrix` 为真时还要求 `matrixClipFromModel` 与刚记下的叉号填充矩阵接近。地面程序按 `matrixClipFromModel` 与 `color` 识别。

关闭 Geometry cursor 时：若是 `drawArrays*` 且 `count === 4`，当这次绘制被识别为叉号轮廓或叉号填充时直接 `return` 跳过；其它 `drawArrays*` 四顶点不走这一支，会继续往后执行。若不满足「`drawArrays*` 且 `count === 4`」，则只要 `count === 4 || count === 5` 就跳过，用来去掉非 `drawArrays*` 的四、五顶点光标填充和黑框。测试时把指针停在建筑物或画面中部才会稳定出现 Geometry cursor，停在路面上出现的是 Ground cross。

关闭 POI 时清空全景 JSON 的 `[1][0][5][0][9]`，并跳过 Offscreen 上小号 `sans-serif` POI 名称，以及程序含 `materialParams_BaseColor` 的图标/网格绘制。3D 路名使用小写的 `materialParams_baseColor` 或 `materialParams_hi_res_texture`，不能按 BaseColor 大小写不敏感匹配。`.ca` 等非 `.com` 主站即使 slot `[9]` 为空，POI 仍可由 immersive 网格画出，所以不能只靠 JSON。`/maps/vt?bpb=` 且解码后含 `immersive-augmentations` 的瓦片同时携带 POI 与 3D 路名网格，不能在只关 POI 时整瓦片丢弃，否则 `.com` 和其它域名上的 3D road name labels 会一起消失。3D 路名和 POI 在页面休眠或一段时间没有鼠标事件后会自行消失，验证时要先移动指针再判断。

路名栅格化分两条互不抢开关的 Canvas 路径。路面编号类路名使用未挂到文档的 2D canvas、`bold 80px Arial`、`shadowBlur === 4`，由 **Road name labels** 控制；同时继续走 `maps-hooks.js` 里对全景 JSON 路名字段的清空。立体/大号路名使用 `OffscreenCanvas` 与 `Google Sans`、字号 `>= 100px`（实测常见 `500 250px "Google Sans Medium"`），由 **3D road name labels** 控制。隐藏时只跳过 `fillText` / `strokeText`，保留原始 `measureText`。若把测量改成空串，画布宽度会变成 0，随后 `getImageData` 抛出 `IndexSizeError`，街景 UI 只剩搜索框。`getImageData` 对宽或高为 0 的调用会钳到 1，避免同类崩溃。

### 6.0 不同域名的街景 WebGL 路径

`maps.google.com`、`.ca`、`.mx`、`.pl` 等域名会加载同一代 Maps JS 包（实测包名形态如 `maps.m.zh_CN.*.O`），差异主要在运行时选用的渲染路径，而不是每个国家域名各写一套着色器。

| 路径 | 典型绘制 | 路名如何出现 | 误伤风险 |
|---|---|---|---|
| WebGL1 | `drawElements` 画全景网格（如 `count === 1678`）；`drawArrays(TRIANGLE_STRIP, 0, 4)` 贴路名纹理 | 先在 2D / Offscreen canvas 上 `fillText`，`getImageData` 后上传为纹理四边形 | 按 `count === 4` 一刀切会藏掉路名；把 `measureText` 置空会让 `getImageData` 宽度为 0 |
| WebGL2 | `drawElementsInstanced`，路名网格计数常见 `2302` / `954` / `936` / `454`，不再依赖 `1950` / `1962` | 同样先栅格化再上传；大号 3D 路名仍走 Offscreen + Google Sans | 只匹配旧的 `1950`/`1962` 会漏藏 3D 路名网格，因此 3D 隐藏以 Canvas 字体特征为主 |

同一浏览器里不同导航也可能在 WebGL1 与 WebGL2 画布之间切换，所以钩子同时包装 `WebGLRenderingContext` 与 `WebGL2RenderingContext`。`.com` 更容易在一次会话里看到 WebGL1 的 `drawArrays/4` 路名条带；`.ca` / `.mx` 等域名更容易走到 WebGL2 instancing，但两边都会调用 `getImageData`，因此 3D 路名隐藏必须保住测量宽度。

Street View overlay 中关闭某项 chrome 显示时，`applyStreetViewChromeVisibility()` 用 CSS 隐藏对应节点：导航面板 `[jsaction*="titlecard.main"]` / `.tGgADf`，指南针 `[jsaction*="compass.main"]`，街景小地图 `.pEO5hf`，搜索栏 `.UL7Qtf [role="search"]`，版权栏 `.OFa6ce`，缩放控件 `[jsaction*="zoom.onPointerOut"]`，分享/关闭顶栏 `.mYn9J`，Google logo `.kpX1dc`，Imagery 栏 `.WzvKIe`。这些开关默认开启；保存配置后立即生效，轮询也会按当前配置重放。

面板默认宽度 `min(920px, 视口)`，打开时默认显示 **Core** 分区。右侧、底边和右下角可拖动调整宽高，尺寸写入 `SVT_SET_SIZE`。导航上方有设置搜索框：关键词与分区 `data-section`、导航按钮文字或分区 `h3` 标题匹配时，切换到该分区并显示其下全部配置项（不做字段过滤）；否则按标签文字过滤字段并跳转到首个匹配分区。控件沿用设置面板深色 HUD 风格。`.svt-set-pegman` 放在标题栏左侧，避免与导航和 History 列表重叠。标题栏不再放置罗盘装饰。

自定义下拉打开时把 `.svt-set-options` 挂到 `#svt-settings`，避免被 shell 的 `transform` 和 surface 裁剪。列表按视口定位，靠近底部时向上展开；点击面板其他位置或再次点击触发器会关闭。

`Restore section` 只把当前分区恢复为默认值。每个配置项在值偏离打开面板时的状态后显示重置按钮，点击后回到该次打开时的值。`.svt-set-row` 的标签、开关和重置按钮始终排在同一行，不因重置按钮出现而增高。自定义下拉所在行使用 `minmax(0, …)` 列宽，触发器过长时省略，重置按钮保持在同一行。`.svt-set-orbit` 用 `clip-path` 裁在面板圆角内，拖拽后面板 overflow 变化时圆环也不溢出。窄屏下导航改为横向滚动，History 行改为单列，下拉占满行宽。

### 6.1 Pegman 动画

设置页 `.svt-set-pegman` 是动画预览，`#svt-set-pegman` 是皮肤选择器。预览默认 `rotating`，按下标题栏进入 `dangling`，松开或取消后播放一次 `dropping`，再恢复旋转。

**Maps 原生机制**：页面的 `.q2sIQ` 只显示 `runway`。按钮把 `runway.pegman` 的拖动事件交给控制器，另一个节点 `.OGIvz.kWFqK` 按当前摆幅选帧。`pegman-swing` 是阻尼摆的定时器，不是按顺序播放整张 sprite 的 CSS 动画。以下参数来自当前页面加载的脚本和样式；设置面板独立计算，不调用 Maps 私有函数。

- 抓起时水平滞后量 `x`（CSS px）和速度 `v`（px/ms）归零。每次移动只做 `x = clamp(x - ΔclientX, -20, 20)`，不清速度、不重启计时器。竖移不加力，急转向时保留惯性。
- 每 10 ms 先更新 `v -= (0.0045 × v + 0.009² × x) × 10`，再更新 `x = clamp(x + 10 × v, -20, 20)`。离开边缘且 `|x| ≤ 1`、`|v| ≤ 0.05` 时停止调度，此时显示中立帧。
- 帧号从 0 开始，`round(8 + x / 2.5)` 只取 0–16，不使用第 17 帧。原生背景偏移为 `-75 × 帧号 - 3` px；预览按自身 68 px 帧高对齐，沿用 `pegman.js` 的 v2 转换及 v3 布局。
- 原生地图向左右边缘平移时会持续牵引。预览在水平拖出起点 50 px 且指针进入视口左右 50 px 范围时模拟该效果：沿牵引方向以 13/18 px 为换向阈值，每步改变速度 0.01 px/ms，限速 ±0.05 px/ms。离开边缘恢复阻尼，不移动地图。

**面板适配**：`.svt-set-pegman-slot` 在标题栏固定 52×52 px，不参与 grid 行高伸缩；`.svt-set-pegman` 绝对居中于槽内。v3 在 `dangling` / `dropping` 时 sprite 放大 1.5 倍，绘制格可大于 52 px 但不撑高 `svt-set-head`。开始 `dropping` 飞行前把占位节点收拢为 52×52 并 `visibility: hidden`，顶栏高度在落下全程保持不变。v2 保持原尺寸。动画期间标题栏 `overflow: visible` 以容纳竖直抬升。拖拽结束时隐藏原节点，另用 `position:fixed` 的飞行节点按二次加速落到页面底部，再从页面最上方落回原位，时长随距离和 `PEGMAN_DROP_SPEED` 变化，然后恢复旋转。飞行期间标题栏其它元素的位置和大小保持不变。旋转帧间隔 `150 / PEGMAN_ROTATE_SPEED` ms，悬挂步进 `10 / PEGMAN_DANGLE_SPEED` ms。再次抓取会中断落下；换肤或关闭时使旧资源回调失效并清理计时器与飞行节点。在 **Map overlay** 中更改 `#svt-set-pegman`（无需 Save configuration）时：旧皮肤的 `dropping` 飞行节点自标题栏位置加速落至视口底部后移除；新皮肤从视口顶部落入 `.svt-set-pegman-slot`。落地后在占位节点上先绘制新皮肤 `rotating` 第 0 帧再显示，并与 `rotating` 循环无缝衔接，中间不得闪出旧皮肤旋转帧。切换过程中再次改选：若新皮肤尚未从顶部开始下落，只更新待入场皮肤，保证从顶部落下的始终是最后一次选择；若已在下落，则改为穿过槽位继续落至视口底部，再按最新选择重新从顶部入场。面板首次拖动后不再触发入场 `rise`，移动时保持面板位置及蜗牛轨道同步。

回归检查：从静止向左移动 20 px 后按住，应从 8 到 16，越过中点回摆到约 4，再停在 8；反向拖动呈镜像。持续小幅移动不应卡在中间帧。

### 6.2 蜗牛

`showSettingsPopup()` 调用 `startSettingsSnail(root)`。蜗牛是 `.svt-set-shell` 内的独立按钮，与 `.svt-set-surface` 同级。只有内层 surface 裁剪面板内容，外层 shell 负责定位和拖拽。蜗牛在面板局部坐标中移动，暂停、拖动、入场和退场时都跟随外框。

设置蜗牛图片随当前街景 metadata 的 `camera` 字段变化（与 `parseMeta` / `LOCATION.camera` 一致）：`smallcam` → 小号车载 emoji，`gen4trekker` → Gen4 徒步车 emoji，缺省或其它值 → 默认蜗牛。全景元数据刷新且设置面板已打开时同步更换图片。

- **轨道**：从右上圆角与上边的切点出发，原图保持正向，沿上、左、下、右四边逆时针爬行。CSS `offset-path` 由四条直线和四段四分之一圆弧组成，`offset-rotate: reverse` 适配朝左的原图，每个圆角连续逆时针转 90°。中心线外移图片半宽，圆弧半径也增加同样的距离，图片底边与外框相切。
- **速度和拖拽**：Web Animations API 线性播放 `offset-distance: 0% → 100%`，一圈时长 `96000 / SNAIL_SPEED` ms。常速等于当前外轨周长除以该时长。纯平移时轨道与面板同步，周长不变，速度不变；尺寸变化时 `ResizeObserver` 重算路径，浏览器按新周长换算像素速度，保留播放进度。视口边缘预留图片宽度加 4 px（桌面 32 px，窄屏 26 px），缩放窗口时重新限制已拖动面板的位置。`SNAIL_KEEP_POSITION` 为真时，关闭面板把 `currentTime` 与暂停状态写入 `SVT_SNAIL`，下次打开从该进度继续。
- **交互**：单击立即暂停或继续，键盘可用 Enter / 空格。两次点击间隔不超过 320 ms 时，恢复播放并以 8 倍速起步，随后 1 秒内按 `1 + 7 × (1 − t)²` 衰减到常速（`t` 为归一化时间）。再次单击可中断加速。系统偏好减少动态效果时默认暂停。
- **生命周期**：只在加速期间用 `requestAnimationFrame` 调用 `updatePlaybackRate()`；常速和暂停时无需 JS 逐帧读取布局。关闭面板时取消动画和加速帧、断开尺寸观察器并移除窗口监听。

浏览器回归：检查右上起点、四边朝向和圆角外侧间距；分别在播放和暂停时拖至视口边缘，缩窄窗口后确认仍可点击；双击后确认 1 秒恢复常速。关闭 `SNAIL_KEEP_POSITION` 后重开从起点出发，开启后重开保持进度。

参考：[MDN CSS Motion Path](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Motion_path)、[MDN Web Animations API 的 Red Queen’s Race 变速示例](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API)、[web.dev 动画性能指南](https://web.dev/articles/animations-guide)。

### 6.3 History

`boot.js` 在全景元数据就绪后调用 `recordStreetViewVisit()`；同一 pano 停留期间用 `touchStreetViewVisit()` 刷新最近浏览时间。最多每 5 秒写一次，写盘合并到 1.5 秒，避免 200 ms 轮询反复序列化整份历史。记录以 panoId 为键。持久化只保留 panoId、最后一次浏览时间 `seenAt`、收藏时间 `bookAt`（秒级时间戳），不再保存 lat/lng、POV、地址、宽高、panoType 或年月。加载时若读到旧版含坐标与 POV 的数组，只抽出这三项并写回 `v: 2`。同一 panoId 只保留一条。

地址、坐标、缩略图朝向、下载尺寸等展示与操作字段来自内存中的 metadata 缓存，不落盘。打开设置面板时（不必进入 History 分区）调用 `prefetchHistoryMetadata()`，按每批最多 100 个 panoId 请求 `GetMetadata`（与社区常用的 batch metadata 相同，参考 [geoguessr-map-making-helper GetMetadata](https://github.com/Saka1zum1/geoguessr-map-making-helper/blob/main/src/services.js)）。缓存只保留列表所需的精简字段。当前正在浏览的全景会直接写入该缓存。缩略图不落盘，优先用 metadata 的 origin heading，否则 heading `0`、pitch `0`、zoom `0`。缩略图以 `.svt-hist-thumb` 铺在行内，进入可视区域附近才赋 `src`，离开后卸掉以释放解码位图；失败后再用默认 POV 重试。

Seen 按最近浏览时间倒序，并按 Today / Yesterday / 日期分组。超过 `HISTORY_MAX` 时按 LRU 丢掉最旧的未见收藏记录；超过 `HISTORY_MAX_AGE_DAYS`（0 为不限期）同样只清 Seen。Bookmark 独立保留，删除 Seen 不会删收藏。快捷键 `bookmarkLocation` 调用 `bookmarkCurrentStreetView()`：若当前 pano 尚未入库则先写入记录，再标记收藏。

打开 History 分区后，只渲染当前滚动窗口可见数量的地点（按列表可视高度估算，并加少量 overscan）。底部 sentinel 由 `IntersectionObserver` 观察，滚到底后再按同样数量追加。行使用 `content-visibility: auto`，追加走 `DocumentFragment`。搜索按地址或 panoId 过滤；输入做 280 ms 防抖，并在持续输入时最多每 600 ms 刷新一次。搜索结果每次最多渲染 10 条，继续向下滚动再加载 10 条。选中状态记在面板的 id 集合里，全选、反选、按时段选择和点击日期分组都作用于当前过滤结果，不限于已渲染行。

每条 Seen 显示 `locality, region`（过长省略）、上次浏览时间，以及进入、复制短链、上传 MMA、下载全景、收藏、删除。Bookmark 显示收藏时间，并用上传 MMA、下载全景替换收藏按钮和上次浏览时间。点击行即可选中，不再使用行内复选框；点击日期分组标题可切换该组全选。Seen / Bookmark 使用下划线页签，工具栏不铺底色，窄面板时按钮换行。工具栏显示已选数量。面板宽度不足 640 px 或视口变窄时，History 行改为单列，操作按钮加大并可换行。History 分区图标采用逆时针时钟样式。

批量复制导出 `[{lat,lng,heading,pitch,zoom,panoId}, ...]`。批量下载先走 `showSvtDownloadPanel()` 选画质，再复用 `downloadPanoramaImage()`；进度写在 `.svt-set-status`，关闭面板后改到顶部小号 `#svt-hist-progress`（进度条、`done / total`、关闭按钮，不显示 Downloading 文案）。批量上传只列出地图和 `previousTags`，调用 `importLocations()`。

### 6.4 API key 与 About

Integration 的 MMA API key 提供 eye open/close SVG 切换。脚本启动后若已保存有效 API key，`boot.js` 调用 `prefetchMmaMaps()` 预取地图列表。About 分区包含脚本版本、作者、许可证、平台及项目、Greasy Fork、Discord 链接；项目链接指向 `https://github.com/Saka1zum1/goole-streetview-toolkit/`。About 卡片下方列出 Useful tools & sites。About 图标由 `aboutIconSvg()` / `svtIcon()` 提供 magnifier、GitHub、Greasy Fork 和 Discord SVG；magnifier logo 使用浅色底座，外部链接保留统一图标与文字布局。

全部 UI 图标经 `svtIcon(name)` 注入 DOM；街景浮层按钮使用 `.svt-icon-glyph`，标题栏日历/下载使用 `.svt-titlecard-icon-btn` 的 `color` 过渡实现 hover。图标键名在 `SVT_SVG`。General 与 Core 分区使用齿轮图标；General 分组标题分别使用 chronograph、measure、data、animation、overlay、coverage 图标。Integration 使用拼图轮廓图标。预览页与设置面板内的按钮 SVG 在按钮格子中水平垂直居中。

### 6.5 Copy metadata

Keybinds 中 `copyMeta` 默认 `R`。General 用下拉选择其中一个字段：coordinates、panoId、countryCode、countryName、region、locality、road、date、altitude、generation。快捷键只复制当前选中的那一个字段；`date` 优先使用街景标题卡上显示的日期文本，`countryName` 由 countryCode 查询。

### 6.6 默认快捷键

- `toggleSettings`：默认 `Tab`，打开或关闭设置面板。
- `openMma`：默认 `M`，打开 Save to Map Making 面板。
- `exactTime`：默认 `T`，执行与日历按钮相同的精确拍摄时间查询。
- `copyMeta`：默认 `R`。
- `hideUi`：默认 `H`。隐藏界面时若侧栏打开则触发 Maps 的 `drawer.close`，并在界面保持隐藏期间按 `.w6VYqd` 的可见宽度重试收起；恢复时再展开。搜索框、标题卡、小地图与工具按钮等其余 chrome 仍用 CSS 隐藏。
- `bookmarkLocation`：默认 `Shift 或 Meta + S`。把当前街景写入 History 收藏；成功、已收藏或失败时用 `showToast()` 提示。Auto history 关闭时仍可收藏。
- `toggleMinimapSplit`：默认 `Q`。小地图收起时点击可见的 `button[jsaction*="click:minimap.split"]` 展开；展开后该按钮被隐藏，再按则点击可见的 `button[jsaction*="minimap.splitClose"]` 收回。找不到按钮时提示失败。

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
