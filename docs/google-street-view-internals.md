# 谷歌街景页面机制

2026-11 在 `maps.google.com` 街景页实测。`_.im`、`_.qy` 这类名字随构建变化，认对象靠结构，不靠名字。

## 页面上的对象

街景逻辑挂在 `window._` 下，键有数千个。查看器是其中这样一个对象：有 `camera.get()`，且 `_.im(camera.get())` 得到的 pov 上有 `od()`。

查看器类的 `prototype.io` 源码同时含有 `this.camera` 和 `.notify`。`io(camera, flow)` 是查看器接到新相机时的入口。页面打开之后这次调用已经发生过，不会再为当前这条街景执行。

换全景时，时间轴和地面箭头调用：

```text
view.moveTo(camera, content, transition, flow)
```

`transition` 为 `null` 时用默认过渡。`flow` 是页面自己的生命周期对象，缺了它画面会黑，URL 上的日期也不更新。只改内容里的 panoId 时，`moveTo` 返回 `false`，全景不会换。

flow 的类：构造函数源码含 `beforedone`，原型同时有 `isActive`、`tick`、`H`。它的 manager 挂在查看器下面：有 `start`，有至少 1 个参数的 `isActive`，没有 `tick`。页面创建时是 `new Flow(manager, paneName)`，再 `flow.H(reason, reason)`。时间轴用的 reason 是 `show_pano`。

## 相机

`camera.get()` 的内容：

```text
[
  [range, lng, lat],
  [heading, tilt, roll],
  [cssWidth, cssHeight],
  fov
]
```

| 字段 | 读法 | 含义 |
|---|---|---|
| heading | `_.tx(pov)` | 度。0 为正北，顺时针。pov 来自 `_.im(cam)` |
| tilt | `pov.od()` | 度。与 URL 的 `t` 相同 |
| fov | `_.lm(cam)` | 垂直张角，度。与 URL 的 `y` 相同 |
| 视口 | 内容数组的第三项 | CSS 像素。不是 canvas backing store 的宽高 |

URL：`@lat,lng,3a,{fov}y,{heading}h,{tilt}t`。`3a` 表示当前是街景。

tilt 以 90 为水平。小于 90 往下看，地平线在画面中线之上；大于 90 往上看。

fov 是垂直张角。水平张角由垂直张角和视口宽高比决定：

```text
tanV = tan(fov / 2)
tanH = tanV * (cssWidth / cssHeight)
```

屏幕中心看向的方向（东、北、上），角度为弧度：

```text
east  = sin(tilt) * sin(heading)
north = sin(tilt) * cos(heading)
up    = -cos(tilt)
```

`_.qy(camera, pixelX, pixelY, out)` 从屏幕像素打到地面，写出的是墨卡托坐标。射线朝上、打不中地面时得到 NaN。打射线前，页面用 `_.fx(matrix, -headingRad, tiltRad, 0)` 旋转：相机空间里 -Z 向前，Y 向上，X 向右。面向正北时，屏幕右侧是东。

换全景时页面重建相机和内容，用的是当前对象的构造函数：

```text
aim = [[3, lng, lat], [heading, tilt], [cssW, cssH], fov]
camera = new cam.constructor(aim)
content = new content.constructor([1, null, null, null, entry])
```

`entry` 长 22。时间轴写入的槽是 `[0]` panoId、`[1]` 为 0、`[8]` 为同一份 aim、`[21]` 为 inner。

```text
inner = [
  null,
  [type, panoId],
  null,
  [null, null, name ? [name] : null],
  null,
  [[[1], [place0, place1, place2]]],
  [null, null, null, null, null, null, null, stamp]
]
```

`type` 为 2 或 10。`place` 是元数据里的原始地点数组。heading、tilt、fov 在换点时保持换之前的值，所以走过箭头之后视角不变。

## 画面

街景画在容器 `.D21QYe`（外层 `.UL7Qtf`）里的 WebGL canvas 上。地面箭头、道路点选都画在这张画布里，没有单独的箭头节点。旁边还有一块同尺寸的 canvas，不单独承载箭头。

拖拽、滚轮、罗盘改的是上面这份相机。URL 里的 `h`、`t`、`y` 会跟着变，但比相机慢，惯性滑动过程中 URL 不是逐帧的。

底部时间轴缩略图是 `button.aLPB6c`，panoId 写在元素 `style` 的 `panoid=` 里。右上角关闭按钮在 `.cE0Abd` 里，按钮类名是 `zmX2Df`。`.cE0Abd` 是靠右排的 flex，里面的节点会被页面改写样式。

## 全景数据

`GetMetadata` 响应里，一条全景在 `data[1][0]`：

| 路径 | 内容 |
|---|---|
| `[1]` | `[type, panoId]` |
| `[2][2]` | 像素尺寸 `[height, width]`。宽小于高时两项是反的 |
| `[3]` | 地址 |
| `[5][0]` | 节点 |
| `[6][7]` | `[year, month]` |

节点的 `[1]` 是地点：`[[null, null, lat, lng], alt, [heading, tilt, roll]]`。这个 heading 是全景图像中心的朝向。`[3][0]` 是 links。`[8]` 是同一地点其它日期，每项 `[linkIndex, [year, month]]`。

被历史项引用的 link 是其它拍摄日。其余带经纬度、且不是自己的 link 是相邻全景，地面箭头指向它们。

瓦片按 512 像素切。层数是 `ceil(log2(宽 / 512))`，上一层是下一层的一半。普通全景地址：

```text
https://streetviewpixels-pa.googleapis.com/v1/tile?cb_client=apiv3&panoid={id}&output=tile&zoom={z}&x={x}&y={y}
```

`type === 10` 走 `lh3.ggpht.com/jsapi2/.../x{x}-y{y}-z{z}/{id}`。图像 `y = 0` 的一行是天空。
