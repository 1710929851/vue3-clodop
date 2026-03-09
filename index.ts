/**
 * vue3-clodop - C-Lodop 云打印 Vue 3 插件
 *
 * 提供从 C-Lodop 本地服务动态加载打印脚本的能力，
 * 并通过 Vue 3 组合式 API 提供响应式的打印功能。
 *
 * 脚本默认从以下地址加载（按优先级降级）：
 * - http://localhost:8000/CLodopfuncs.js?priority=1
 * - http://localhost:18000/CLodopfuncs.js?priority=0
 *
 * @example 插件安装
 * ```ts
 * // main.ts
 * import { createApp } from 'vue';
 * import App from './App.vue';
 * import { CLodopPlugin } from 'vue3-clodop';
 *
 * const app = createApp(App);
 *
 * app.use(CLodopPlugin, {
 *   // 可选配置
 *   license: {
 *     companyName: 'MyCompany',
 *     license: 'XXXX-XXXX-XXXX',
 *   },
 *   debug: false,
 * });
 *
 * app.mount('#app');
 * ```
 *
 * @example 在组件中使用
 * ```vue
 * <script setup lang="ts">
 * import { useCLodop, Orientation } from 'vue3-clodop';
 *
 * const { printer, isReady, isLoading, error } = useCLodop();
 *
 * function doPrint() {
 *   if (!printer.value) return;
 *   printer.value
 *     .init('测试')
 *     .setPageSize({ orientation: Orientation.Portrait, width: 2100, height: 2970, name: 'A4' })
 *     .addText({ top: 50, left: 50, width: 500, height: 50, content: '你好' })
 *     .preview();
 * }
 * </script>
 * ```
 */

import type { App, Plugin } from 'vue';
import type { CLodopPluginOptions } from './types';
import { _setGlobalOptions } from './composable';

// =====================================================================
//  Vue 3 插件
// =====================================================================

/**
 * C-Lodop Vue 3 插件
 *
 * 安装后会：
 * 1. 保存全局配置，供 useCLodop 组合式函数读取
 * 2. 注入 $clodopOptions 到全局属性（Options API 兼容）
 *
 * @example
 * ```ts
 * import { createApp } from 'vue';
 * import { CLodopPlugin } from 'vue3-clodop';
 *
 * const app = createApp(App);
 * app.use(CLodopPlugin, {
 *   scriptUrls: [
 *     'http://localhost:8000/CLodopfuncs.js?priority=1',
 *     'http://localhost:18000/CLodopfuncs.js?priority=0',
 *   ],
 *   timeout: 10000,
 *   license: {
 *     companyName: '',
 *     license: '',
 *   },
 *   debug: false,
 * });
 * ```
 */
export const CLodopPlugin: Plugin = {
  install(app: App, options: CLodopPluginOptions = {}) {
    // 保存全局配置
    _setGlobalOptions(options);

    // 注入到全局属性（支持 Options API 通过 this.$clodopOptions 访问）
    app.config.globalProperties.$clodopOptions = options;

    // 通过 provide/inject 方式提供配置
    app.provide('clodop-options', options);

    if (options.debug) {
      console.log('[CLodopPlugin] 已安装，配置:', {
        scriptUrls: options.scriptUrls ?? '(默认)',
        timeout: options.timeout ?? 10000,
        autoLoad: options.autoLoad ?? true,
        hasLicense: !!options.license,
      });
    }
  },
};

// =====================================================================
//  重新导出所有公共 API
// =====================================================================

// 组合式函数
export { useCLodop } from './composable';
export type { UseCLodopReturn, UseCLodopOptions } from './composable';

// 打印类
export { CLodopPrinter } from './printer';

// 脚本加载器
export {
  loadCLodopScript,
  unloadCLodopScript,
  getDefaultUrls,
  checkServiceAvailable,
  getLoadState,
  isHttpsEnv,
} from './loader';

// 工具函数
export {
  arrayBufferToBase64,
  blobToBase64,
  fetchPdfAsBase64,
  readFileAsBase64,
  fetchImageAsDataUri,
  readFileAsDataUri,
} from './utils';

// 枚举
export {
  Orientation,
  PenStyle,
  Alignment,
  BarcodeType,
  ShapeType,
  ItemPageType,
  HorizontalOrient,
  VerticalOrient,
  PreviewDispMode,
  FileWriteMode,
  CLodopStatus,
  PrintModeType,
  StyleAKey,
} from './types';

// 类型
export type {
  CLodopRaw,
  RawPrinterInfo,
  Rect,
  TextItemOptions,
  HtmlItemOptions,
  ImageItemOptions,
  BarcodeItemOptions,
  RectItemOptions,
  LineItemOptions,
  ShapeItemOptions,
  ChartItemOptions,
  PdfItemOptions,
  UrlItemOptions,
  TableItemOptions,
  DiagonalLineItemOptions,
  PageSizeOptions,
  PreviewWindowOptions,
  TextStyleOptions,
  ItemStyleOptions,
  PrinterInfo,
  LicenseOptions,
  TaskResult,
  CLodopPluginOptions,
  CLodopEndpoint,
} from './types';

// 默认导出插件
export default CLodopPlugin;

