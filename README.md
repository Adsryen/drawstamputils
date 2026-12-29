# 印匠 · DrawStamp Workbench

> **Precision Atelier** — 基于 Vue 3、TypeScript 与 Canvas 的本地电子印章制作工作台。

[![GitHub](https://img.shields.io/badge/GitHub-Adsryen%2Fdrawstamputils-171A1F?logo=github)](https://github.com/Adsryen/drawstamputils)
[![Vue](https://img.shields.io/badge/Vue-3.4-42B883?logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-Apache--2.0-B53B2B.svg)](LICENSE)

![印匠工作台运行效果](UI/workbench-live.png)

## 简介

这是 [xxss0903/drawstamputils](https://github.com/xxss0903/drawstamputils) 的 fork，由 [Adsryen](https://github.com/Adsryen) 维护，当前已升级为完整的 **Precision Atelier / 印艺精工** 专业印章工作台，并合并了印章提取能力，让提取结果可以直接进入当前画布继续编辑。

项目完全在浏览器本地运行，不依赖后端服务或 Cloudflare Workers。所有文字、图形与效果均通过 `<canvas>` 实时绘制，配置可以保存为 JSON 模板，也可以导出为 PNG、JPEG 或 SVG（内嵌 PNG）。

> **重要提示**：本项目仅供学习、设计和参考使用。请勿将生成的印章图片用于伪造、欺诈或其他违法用途；使用本项目产生的一切责任由使用者自行承担。

## 当前版本亮点

### 专业三栏工作台

- **顶部命令中心**：深墨色顶栏，集中放置品牌标识、文档状态、添加元素、导入/导出模板、重置、下载印章和 GitHub 仓库入口。
- **添加元素菜单**：公司名称、印章类型、内圈、图片、SVG、横线和竖线统一收纳在一个弹出菜单中，支持展开动画、点击外部关闭和 `Esc` 关闭。
- **左侧元素库**：分组展示图层内容，支持分类标签、图层数量、选中高亮、悬停操作、双击重命名以及编辑/清除/删除。
- **中间实时画布**：画布随中间栏尺寸自动调整分辨率，印章在标尺之外的可用区域自动居中，支持拖拽移动与 `Ctrl + 滚轮` 缩放。
- **右侧属性检查器**：统一的分组标题、输入框、颜色选择器、开关、滑块、预设卡片与底部实时同步状态。

### 常用印章尺寸预设

在「印章基本设置」顶部可一键应用常用规格，并同步设置宽高与对应形状：

| 预设 | 尺寸 | 形状 |
|---|---|---|
| 圆形 40 | 40 × 40 mm | 椭圆 / 圆形 |
| 圆形 42 | 42 × 42 mm | 椭圆 / 圆形 |
| 椭圆 40×30 | 40 × 30 mm | 椭圆 / 圆形 |
| 竖椭圆 30×40 | 30 × 40 mm | 椭圆 / 圆形 |
| 方章 20 | 20 × 20 mm | 矩形 |
| 矩形 40×30 | 40 × 30 mm | 矩形 |

手动修改宽高后，当前匹配的预设会自动高亮。

### 印章元素与效果

- 公司名称、印章类型、编码、税号，可多行、多实例独立配置
- 五角星、图片、内圈圆形、SVG 图形、横线与竖线
- 实线、虚线、点线边框，支持自定义颜色与背景填充
- 做旧效果、毛边效果、防伪纹路与手动做旧
- 支持圆形、椭圆形、矩形、菱形、三角形、有机/不规则形状
- 支持字体、字号、压缩比例、字符间距、位置与旋转等细粒度参数

### 印章提取与再编辑

`extractstamp` 的提取能力已经合并进当前项目，不再需要跳转到独立站点：

- 顶栏「提取印章」打开专业提取弹窗
- 支持点击选择或拖拽上传 JPG / PNG / WebP / BMP / GIF 图片
- 自动识别红色或蓝色印章，也可以手动指定原色
- 自动检测多个候选区域，支持缩略图切换
- 可调颜色容差与裁切留白，边缘抗锯齿保留为透明度
- 默认「保留原色」：自动采样原图高饱和区域的主色，避免提取结果被统一成偏暗的印章主色
- 支持切换「统一着色」，可指定任意颜色或一键匹配当前印章主色
- 默认「替换当前印章并继续编辑」：清空原生成元素，仅保留提取图像，自动适配宽高比例并选中图片图层
- 也可取消替换，改为「添加为图片图层」，叠加到现有印章中
- 提取后的印章可继续在右侧调整宽度、高度、位置、旋转与保持比例，并可正常导出 PNG / JPEG / SVG
- 图像分析完全使用浏览器 Canvas 像素处理，不需要上传图片或加载 OpenCV 运行时

![提取印章弹窗](UI/extract-stamp-dialog.png)

### 导出与模板

- 导出 PNG / JPEG：可配置分辨率、JPEG 质量与输出比例
- 导出 SVG：内嵌 PNG 数据，适合矢量工作流
- 导出模板：把完整印章配置保存为紧凑的 JSON 文件
- 导入模板：读取本地 JSON 模板并恢复全部配置
- 重置印章：恢复默认基础配置

### 图标与品牌资产

- 界面图标统一使用 [Lucide](https://lucide.dev/) 矢量图标库，移除了旧版彩色 emoji
- 默认印章主色调整为更符合印章场景的朱砂红 `#B53B2B`
- 新增品牌应用图标：朱砂红圆角印面 + 白色「印」字
- 提供 SVG 源文件及 64 / 128 / 180 / 256 / 512 px PNG
- 已配置 favicon、Apple Touch Icon、Open Graph 图片和主题色

![印匠应用图标](UI/brand-icon-preview.png)

### Pencil 设计稿

项目在 `UI/` 目录保留完整可编辑设计资产：

- [UI/seal-workbench.pen](UI/seal-workbench.pen)：Pencil 工作台设计稿与应用图标规范
- [UI/seal-workbench-preview.png](UI/seal-workbench-preview.png)：设计稿预览
- [UI/workbench-live.png](UI/workbench-live.png)：浏览器实际运行截图
- [UI/brand-icon-preview.png](UI/brand-icon-preview.png)：应用图标规范预览
- [UI/seal-preview.svg](UI/seal-preview.svg)、[UI/seal-preview.png](UI/seal-preview.png)：设计稿中的印章示例素材

![Pencil 设计稿预览](UI/seal-workbench-preview.png)

## 快速开始

环境要求：Node.js 18+（推荐 20/22）与 npm。

```bash
git clone https://github.com/Adsryen/drawstamputils.git
cd drawstamputils
npm install
npm run dev
```

默认开发地址以 Vite 终端输出为准，通常为 `http://localhost:5173/`。如果本机端口被占用或被系统保留，可指定端口：

```bash
npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
```

其他命令：

```bash
npm run build
npm run preview
```

## 使用说明

### 画布操作

- 在画布中拖拽印章可调整位置
- `Ctrl + 滚轮` 可缩放画布视图
- 鼠标移出画布时会结束拖拽预览并重绘
- 画布尺寸变化时会自动调整渲染分辨率，无需手动刷新

### 添加与编辑元素

1. 点击顶栏「添加元素」或左栏底部「添加新元素」
2. 选择公司名称、印章类型、内圈、图片、SVG、横线或竖线
3. 在左侧元素库选择对应图层
4. 在右侧检查器中调整尺寸、字体、颜色、位置和效果
5. 通过顶栏「导入模板 / 导出模板」保存或复用配置
6. 点击「下载印章」选择格式与输出尺寸

### 快速制作圆形印章

1. 在右侧「常用尺寸」点击「圆形 40」或「圆形 42」
2. 按需调整印章颜色、外圈线宽、字体与效果
3. 点击顶栏「下载印章」导出

### 从图片提取印章

1. 点击顶栏「提取印章」
2. 上传或拖入包含印章的图片，等待自动识别
3. 如有多个候选区域，在结果缩略图中选择需要的印章
4. 按需调整印章原色、颜色容差、裁切留白与提取颜色
5. 保持勾选「替换当前印章并继续编辑」，或取消勾选改为叠加图片图层
6. 点击「替换并继续编辑」或「添加为图片图层」
7. 在右侧图片设置中继续调整大小、位置与旋转，再导出印章

## 作为库使用

核心绘制能力位于 `src/DrawStampUtils.ts`，类型定义位于 `src/DrawStampTypes.ts`。

```bash
npm install drawstamputils
```

```typescript
import { DrawStampUtils } from 'drawstamputils'

const drawStampUtils = new DrawStampUtils(canvasRef, 10)
drawStampUtils.refreshStamp()
```

常用 API：

| API | 说明 |
|---|---|
| `refreshStamp()` | 重新绘制当前印章 |
| `getDrawConfigs()` | 获取完整印章配置 |
| `setDrawConfigs(config)` | 应用模板配置 |
| `getExportBaseSize(padding)` | 获取导出基准尺寸 |
| `saveStampAsPNG(format, quality, width, height)` | 导出 PNG / JPEG / SVG（内嵌 PNG） |
| `resetZoom()` | 重置缩放与平移 |
| `resizeCanvas(width, height)` | 调整画布分辨率，供响应式界面使用 |
| `setDraggable(enabled)` | 开启或关闭拖拽 |

主要配置分组：

| 配置字段 | 功能 |
|---|---|
| `width` / `height` | 印章宽高（mm） |
| `primaryColor` | 印章主色 |
| `company` / `companyList` | 公司名称文字及多行配置 |
| `stampType` / `stampTypeList` | 印章类型文字及多行配置 |
| `stampCode` / `stampCodeList` | 印章编码 |
| `taxNumber` | 税号文字 |
| `drawStar` / `imageList` | 五角星、自定义图片 |
| `innerCircle` / `innerCircleList` | 内圈圆形 |
| `svgList` / `lineList` | SVG 图形与自定义线条 |
| `outBorder` | 外圈边框样式、颜色与线宽 |
| `roughEdge` | 毛边效果 |
| `securityPattern` | 防伪纹路 |
| `agingEffect` | 做旧效果与手动做旧记录 |
| `ruler` | 标尺、网格线与坐标提示 |
| `offsetX` / `offsetY` | 印章位置偏移 |

完整字段、类型与默认值请参考 [src/DrawStampTypes.ts](src/DrawStampTypes.ts) 和 [src/utils/InitDrawStampConfigsUtils.ts](src/utils/InitDrawStampConfigsUtils.ts)。

## 项目结构

```text
drawstamputils/
├─ public/
│  ├─ logo.svg                 # 品牌图标 SVG 源文件
│  ├─ logo64.png ... logo512.png
│  └─ stamp_*.png              # 印章示例图
├─ UI/                         # Pencil 设计稿、预览图和设计素材
├─ src/
│  ├─ App.vue                  # 全视口应用外壳
│  ├─ main.ts                  # Vue 入口与主题样式加载
│  ├─ style.css                # 全局样式
│  ├─ inspector-theme.css      # 右侧检查器主题
│  ├─ DrawStampUtils.ts        # Canvas 印章绘制核心
│  ├─ DrawStampTypes.ts        # 配置类型定义
│  ├─ EditorControls.vue       # 属性面板调度
│  ├─ components/
│  │  ├─ editor/
│  │  │  ├─ StampWorkspace.vue # 工作台主界面与顶部命令栏
│  │  │  ├─ StampWorkspace.css
│  │  │  ├─ ElementList.vue    # 左侧元素库
│  │  │  ├─ PropertiesPanel.vue# 右侧检查器
│  │  │  ├─ StampExtractorDialog.vue # 印章提取弹窗
│  │  │  └─ panels/            # 各属性子面板
│  │  └─ ContactUs.vue         # 联系我们页面
│  ├─ utils/                   # 边框、文字、标尺、效果与印章提取工具
│  │  └─ extractStamp.ts       # HSV 颜色提取、透明蒙版与多候选识别
│  └─ i18n/index.ts            # 中 / 英 / 日多语言
├─ index.html                  # favicon、SEO、OG 与主题色
└─ package.json
```

## 技术栈

- Vue 3 `<script setup>`
- TypeScript
- Vite 5
- HTML Canvas 2D
- 纯 Canvas 图像处理（印章提取无 OpenCV 运行时依赖）
- Vue I18n
- Lucide Vue Next
- Pencil / `.pen` 设计文件

## 更新日志

### Precision Atelier 改造 · 2026-12-29

- 新增设计软件风格的深墨顶栏与专业三栏工作台界面
- 重做左侧元素库、右侧属性检查器和画布状态条
- 新增常用印章尺寸预设，一键同步宽高与形状
- 画布改为随容器自适应分辨率，印章自动居中
- 默认印章颜色改为朱砂红
- 界面图标从 emoji 全部替换为 Lucide 矢量图标
- 新增品牌应用图标、favicon、Apple Touch Icon 与 OG 图片
- 新增 Pencil 可编辑设计稿 `UI/seal-workbench.pen`
- 顶栏新增 GitHub 仓库入口
- 合并印章提取工作流：多候选识别、颜色容差、重新着色、替换/叠加两种应用方式
- 更新中 / 英 / 日文案与完整项目文档

### 上游历史版本

- `v0.2.5`：抽取印章工具、字体与导出能力完善
- `v0.2.x`：内圈列表、模板导入导出、多行公司名称与印章类型
- `v0.2.0`：图片替代五角星、多配置公司名称与印章类型
- `v0.1.0`：字体设置与提取印章独立库
- `v0.0.x`：毛边、做旧、防伪纹路、字体粗细等基础能力

## 上游项目与相关链接

- 原仓库：[xxss0903/drawstamputils](https://github.com/xxss0903/drawstamputils)
- 印章提取能力参考：[xxss0903/extractstamp](https://github.com/xxss0903/extractstamp)（当前 fork 已内置提取工作流）
- 本 fork：[Adsryen/drawstamputils](https://github.com/Adsryen/drawstamputils)
- 维护者 GitHub：[Adsryen](https://github.com/Adsryen)

## 许可证

本项目基于 [Apache License 2.0](LICENSE) 开源，版权与许可信息遵循原项目及本 fork 的 LICENSE 文件。
