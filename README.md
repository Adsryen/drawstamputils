# 印匠 · DrawStamp Workbench

基于 Vue 3、TypeScript 与 Canvas 的本地电子印章工作台。支持在线制作印章、从图片中提取印章，并直接进入编辑器继续调整和导出。

[![Live Demo](https://img.shields.io/badge/Live%20Demo-adsryen.github.io-B53B2B?logo=githubpages&logoColor=white)](https://adsryen.github.io/drawstamputils/)
[![GitHub](https://img.shields.io/badge/GitHub-Adsryen%2Fdrawstamputils-171A1F?logo=github)](https://github.com/Adsryen/drawstamputils)
[![Vue](https://img.shields.io/badge/Vue-3.4-42B883?logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-Apache--2.0-6B7280.svg)](LICENSE)

![印匠工作台](UI/workbench-live.png)

## 在线预览

**https://adsryen.github.io/drawstamputils/**

页面由 GitHub Pages 自动部署，所有绘制与图片处理都在浏览器本地完成。

## 功能

- 专业三栏印章工作台：顶部命令栏、左侧元素库、自适应实时画布、右侧属性检查器
- 支持公司名称、印章类型、编码、税号、五角星、内圈、图片、SVG 与自定义线条
- 支持圆形、椭圆、矩形、菱形、三角形与不规则形状
- 支持做旧、毛边、防伪纹路、手动做旧及多种边框样式
- 内置常用印章尺寸预设，可一键同步宽高与形状
- 支持 PNG、JPEG、SVG（内嵌 PNG）导出，以及 JSON 模板导入导出
- 内置印章提取：上传或拖拽图片，自动识别红/蓝印章与多个候选区域
- 提取结果默认保留原图主色，也支持统一着色；可替换当前印章或作为图片图层叠加
- 提取后的印章可以在右侧继续调整大小、位置、旋转并正常导出
- 自动保存本地草稿，刷新或关闭页面后自动恢复当前配置与提取图片
- 画布预览支持透明棋盘格、白色、暖纸、浅灰、深墨与自定义底色，并可独立显示或隐藏网格虚线，均不影响导出
- 界面使用 Lucide 矢量图标，提供完整品牌图标与 Pencil 可编辑设计稿

![印章提取](UI/extract-stamp-dialog.png)

## 本地运行

环境要求：Node.js 18+ 与 npm。

```bash
git clone https://github.com/Adsryen/drawstamputils.git
cd drawstamputils
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## 使用方式

- **制作印章**：在右侧「常用尺寸」选择规格，按需调整文字、图形、颜色与效果，然后点击顶栏「下载印章」导出。
- **提取印章**：点击顶栏「提取印章」上传图片，选择候选区域并调整识别参数；默认替换当前印章并自动选中图片图层，取消勾选则作为图层叠加。
- **画布操作**：拖拽移动印章，`Ctrl + 滚轮` 缩放预览。
- **模板复用**：通过顶栏「导入模板 / 导出模板」保存和恢复完整配置。

## 设计与素材

Pencil 可编辑设计稿、预览图和应用图标规范位于 `UI/` 目录：

- `UI/seal-workbench.pen` — 工作台与应用图标设计稿
- `UI/seal-workbench-preview.png` — 设计稿预览
- `UI/extract-stamp-dialog.png` — 印章提取弹窗截图
- `UI/brand-icon-preview.png` — 品牌图标规范
- `public/logo.svg` — 品牌图标源文件

## 技术栈

Vue 3 · TypeScript · Vite 5 · Canvas 2D · Vue I18n · Lucide Vue Next · IndexedDB

印章提取使用纯 Canvas 图像处理，不依赖 OpenCV 运行时。

## 致谢与许可

本项目基于 [xxss0903/drawstamputils](https://github.com/xxss0903/drawstamputils) fork 并由 [Adsryen](https://github.com/Adsryen) 维护；印章提取能力参考 [xxss0903/extractstamp](https://github.com/xxss0903/extractstamp)。

基于 [Apache License 2.0](LICENSE) 开源。请合法合规地使用本项目，生成的印章图片仅用于学习、设计或经授权的场景。
