# Kakao 路景与对比模式

2026-11 在 Kakao 路景页看过界面，并对照过 `panorama.js`。类名和 `data-id` 会变，认结构。

## 查看器

一条路景只有一个相机。拖拽调用这个相机的 `panTilt(pan, tilt)`，改完后更新矩阵。滚轮走 `panoScrollZoom.onWheel`。画面上的全景每帧读这份矩阵，平移和缩放不重传纹理。

全景贴在球面网格上，由两层数据组成：

- 一张约 1280×640 的整图预览，始终垫在下面。
- 512×512 的瓦片盖在预览上。只请求当前视锥里的瓦片。一次观察里，32 块中请求了 11 块。
- 瓦片上传后留在 GPU。细瓦片未到时，粗的一层仍然盖住对应区域。

地面箭头是查看器自己的 UI。它跟着相机刷新，不是全景纹理的一部分。

## 对比在查看器里的位置

对比不建立第二个相机。过去影像场景在初始化时拿主场景的相机，再把图层挂进主场景：

```text
scene = app.renderView.getSceneManager()
past.setCamera(scene.getCamera())
scene.addLayer(previewLayer, tileLayer, maskLayer, emptyLayer)
```

之后拖拽和滚轮仍然写主相机。当前全景和过去影像读到的是同一次更新的矩阵。

`compareMode` 打开时，过去影像层参加渲染。这个模式下查看器跳过地面箭头 UI 的刷新，缩放仍然走 `panoScrollZoom.onWheel`。

退出是过去影像的 `hide()`：

- 关掉过去影像的地形
- 清掉过去全景数据
- `compareMode = false`
- 渲染通道切回 `"RV"`
- `viewRender()`

这里没有 `setViewpoint`，也没有把 pan、tilt、zoom 写回进入对比之前。视角留在主相机上。

## 界面

入口在 `#view .box_tool .wrap_btn`，按钮是 `button.btn_util.btn_compare`，`data-id="diffBtn"`。

打开后的面板是 `div.info_roadview.info_viewpast`。

| 区域 | 节点 | 行为 |
|---|---|---|
| 模式 | `.set_mode` | `data-id="overlapBtn"` 为重叠（겹침），`data-id="splitBtn"` 为分割（분할） |
| 日期 | `.wrap_date` 内两个 `.info_date` | `data-id="leftView"` 与 `"rightView"`。宽度跟着分割位置变化 |
| 日期列表 | `.info_date .wrap_opt` | `data-id="currentDateContainer"`。最近一次拍摄带 `opt_latest`，文案有 `(최근)` |
| 分割线 | `[data-id=slider]` | 只在重叠模式显示 |

每一侧的列表是该点位的拍摄日。选择只更换这一侧的全景，另一侧不变。

## 两种合成

合成在主场景里完成，用的是主相机的矩阵。

重叠：同一个视口。着色器用分割比例 `u_rto` 决定竖线左边画哪一层、右边画哪一层。滑杆改的是这个比例。

分割：左右两个视口。两个视口使用同一份 pan、tilt 和缩放，各自画自己的全景。

走过道路时，移动发生在主场景。过去影像层保持挂在场景里，用同一相机跟着走，对比画面不会被拆掉再铺一次。
