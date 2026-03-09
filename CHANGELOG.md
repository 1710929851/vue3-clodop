# Changelog

## 0.1.0 (2026-03-09)

首次发布。

### 核心功能

- **CLodopPrinter** 类：类型安全的 Builder 模式流式 API，封装原始 CLODOP 对象全部功能
- **useCLodop** 组合式函数：Vue 3 响应式打印能力（自动加载脚本、状态管理）
- **CLodopPlugin** Vue 3 插件：全局配置注入

### 打印能力

- 文本、HTML、图片、条码/二维码、PDF、URL、表格、图表、图形等打印项
- 样式设置（字体、颜色、对齐、边框等）+ 批量样式 setItemStyles
- 页面设置（纸张大小、方向、页边距、分页）
- 打印模式（起止页、打印后不清除等）
- 预览窗口自定义
- 对角线 / 斜线表头绘制
- AO 桥接远程打印

### PDF / 图片跨域解决方案

- `fetchPdfAsBase64` / `addPdfFromUrl`：远程 PDF 下载转 Base64
- `fetchImageAsDataUri` / `addImageFromUrl`：远程图片下载转 data URI
- `readFileAsBase64` / `readFileAsDataUri`：本地 File 对象读取
- `blobToBase64`：Blob 转 Base64
- `addImage` 智能识别 content 格式（URL 自动加 crossOrigin、Base64、HTML 透传、本地路径）

### 异步方法

- `printAsync` / `previewAsync`：Promise 风格打印/预览
- `getValueAsync` / `getDialogValueAsync`：异步获取值/对话框
- `addPdfFromUrl` / `addPdfFromFile`：异步添加 PDF
- `addImageFromUrl` / `addImageFromFile`：异步添加图片

### 其他

- 完整 TypeScript 类型定义（所有接口、枚举均已导出）
- 脚本动态加载器（自动降级 localhost:8000 → localhost:18000）
- 116 个单元测试
- ESM + CJS 双格式输出 + 类型声明文件
