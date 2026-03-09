/**
 * C-Lodop Vue 3 组合式函数
 *
 * 提供响应式的 CLodop 打印能力，支持：
 * - 自动从 C-Lodop 本地服务加载脚本
 * - 响应式的连接状态（isReady / isLoading / error）
 * - 自动管理生命周期（组件卸载时清理）
 * - 手动重新加载
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import { useCLodop, Orientation, BarcodeType } from 'vue-clodop';
 *
 * const { printer, isReady, isLoading, error, reload } = useCLodop();
 *
 * function handlePrint() {
 *   if (!printer.value) return;
 *   printer.value
 *     .init('订单打印')
 *     .setPageSize({ orientation: Orientation.Portrait, width: 2100, height: 2970, name: 'A4' })
 *     .addText({ top: 10, left: 10, width: 200, height: 30, content: '你好，世界' })
 *     .preview();
 * }
 * </script>
 * ```
 */

import { shallowRef, ref, onMounted, onUnmounted, type Ref, type ShallowRef, readonly, markRaw } from 'vue';
import { loadCLodopScript, getDefaultUrls } from './loader';
import { CLodopPrinter } from './printer';
import type { CLodopRaw, CLodopPluginOptions, LicenseOptions } from './types';
import { CLodopStatus } from './types';

/** useCLodop 返回值接口 */
export interface UseCLodopReturn {
  /**
   * CLodopPrinter 实例（未就绪时为 null）
   *
   * 使用 shallowRef 包裹，避免 Vue 深层响应式代理干扰 CLODOP SDK 内部状态管理。
   * CLODOP 对象内部通过 WebSocket 传输数据时依赖纯 JS 对象的属性遍历和序列化，
   * Vue 的 reactive Proxy 会破坏这一机制导致 itemcount=0。
   */
  printer: Readonly<ShallowRef<CLodopPrinter | null>>;
  /** 原始 CLODOP 对象（未就绪时为 null） */
  rawCLodop: Readonly<ShallowRef<CLodopRaw | null>>;
  /** 当前状态 */
  status: Readonly<Ref<CLodopStatus>>;
  /** 是否已就绪 */
  isReady: Readonly<Ref<boolean>>;
  /** 是否正在加载 */
  isLoading: Readonly<Ref<boolean>>;
  /** 错误信息（无错误时为 null） */
  error: Readonly<Ref<Error | null>>;
  /** C-Lodop 版本号 */
  version: Readonly<Ref<string>>;
  /** 手动重新加载 */
  reload: () => Promise<void>;
}

/**
 * useCLodop 组合式函数的选项（可覆盖插件级别配置）
 */
export interface UseCLodopOptions {
  /** 脚本 URL 列表 */
  scriptUrls?: string[];
  /** 加载超时时间（毫秒） */
  timeout?: number;
  /** 许可证配置 */
  license?: LicenseOptions;
  /** 是否在 onMounted 时自动加载，默认 true */
  autoLoad?: boolean;
  /** 是否启用调试日志 */
  debug?: boolean;
}

/** 插件级别的全局配置（通过 app.use 注入） */
let _globalOptions: CLodopPluginOptions = {};

/**
 * 设置全局选项（由插件 install 调用）
 * @internal
 */
export function _setGlobalOptions(options: CLodopPluginOptions): void {
  _globalOptions = options;
}

/**
 * 获取全局选项
 * @internal
 */
export function _getGlobalOptions(): CLodopPluginOptions {
  return _globalOptions;
}

/**
 * Vue 3 组合式函数：使用 C-Lodop 打印
 *
 * 自动从 C-Lodop 本地服务（localhost:8000 / localhost:18000）
 * 动态加载打印脚本，并提供响应式的打印能力。
 *
 * @param options 可选配置，覆盖插件级别的默认配置
 * @returns 响应式的打印相关状态和方法
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import { useCLodop, Orientation } from 'vue-clodop';
 *
 * const { printer, isReady, isLoading, error } = useCLodop();
 *
 * function doPrint() {
 *   if (!printer.value) return;
 *   printer.value
 *     .init('测试打印')
 *     .setPageSize({ orientation: Orientation.Portrait, width: 2100, height: 2970, name: 'A4' })
 *     .addText({ top: 50, left: 50, width: 500, height: 50, content: '打印内容' })
 *     .preview();
 * }
 * </script>
 *
 * <template>
 *   <div v-if="isLoading">正在连接打印服务...</div>
 *   <div v-else-if="error">{{ error.message }}</div>
 *   <button v-else :disabled="!isReady" @click="doPrint">打印</button>
 * </template>
 * ```
 *
 * @example
 * ```ts
 * // 自定义配置
 * const { printer, isReady } = useCLodop({
 *   scriptUrls: ['http://192.168.1.100:8000/CLodopfuncs.js?priority=1'],
 *   timeout: 15000,
 *   license: {
 *     companyName: 'MyCompany',
 *     license: 'XXXX-XXXX-XXXX',
 *   },
 * });
 * ```
 */
export function useCLodop(options?: UseCLodopOptions): UseCLodopReturn {
  // 合并配置：局部选项 > 全局选项 > 默认值
  const mergedOptions = {
    scriptUrls: options?.scriptUrls ?? _globalOptions.scriptUrls ?? getDefaultUrls(),
    timeout: options?.timeout ?? _globalOptions.timeout ?? 10000,
    license: options?.license ?? _globalOptions.license,
    autoLoad: options?.autoLoad ?? _globalOptions.autoLoad ?? true,
    debug: options?.debug ?? _globalOptions.debug ?? false,
  };

  // 响应式状态
  // 重要：printer 和 rawCLodop 必须使用 shallowRef，不能使用 ref！
  // 原因：ref() 会对对象值进行深层 reactive() 包裹，创建 Proxy 代理。
  // CLODOP 原始对象内部通过 this.ItemDatas 存储打印项，通过 createPostDataString()
  // 使用 for...in 遍历序列化后经 WebSocket 发送。Vue 的深层 Proxy 会干扰这一过程，
  // 导致 AddItemArray 添加的打印项在序列化时丢失（itemcount=0）。
  // shallowRef 仅在 .value 赋值时触发响应式更新，不会对内部属性创建 Proxy。
  const printer = shallowRef<CLodopPrinter | null>(null);
  const rawCLodop = shallowRef<CLodopRaw | null>(null);
  const status = ref<CLodopStatus>(CLodopStatus.Idle);
  const isReady = ref(false);
  const isLoading = ref(false);
  const error = ref<Error | null>(null);
  const version = ref('');

  /** 调试日志 */
  function debugLog(...args: any[]): void {
    if (mergedOptions.debug) {
      console.log('[useCLodop]', ...args);
    }
  }

  /**
   * 核心加载逻辑
   */
  async function doLoad(): Promise<void> {
    // 如果已经就绪，跳过
    if (isReady.value && printer.value) {
      debugLog('已就绪，跳过加载');
      return;
    }

    status.value = CLodopStatus.Loading;
    isLoading.value = true;
    error.value = null;

    debugLog('开始加载 CLodop 脚本...', mergedOptions.scriptUrls);

    try {
      const clodop = await loadCLodopScript(
        mergedOptions.scriptUrls,
        mergedOptions.timeout
      );

      debugLog('脚本加载成功，版本:', clodop.VERSION);

      // 设置许可证
      if (mergedOptions.license) {
        debugLog('设置许可证...');
        clodop.SET_LICENSES(
          mergedOptions.license.companyName,
          mergedOptions.license.license,
          mergedOptions.license.licenseA,
          mergedOptions.license.licenseB
        );
      }

      // 使用 markRaw 标记 CLODOP 原始对象和 Printer 实例，
      // 防止它们在任何场景下被 Vue 的 reactive() 深层包裹。
      // CLODOP 对象包含 WebSocket、回调函数、内部状态字典等，
      // 不适合被 Vue 的响应式 Proxy 代理。
      markRaw(clodop);
      const printerInstance = markRaw(new CLodopPrinter(clodop));
      printer.value = printerInstance;
      rawCLodop.value = clodop;
      version.value = clodop.VERSION;
      status.value = CLodopStatus.Ready;
      isReady.value = true;
      isLoading.value = false;

      debugLog('CLodopPrinter 就绪');

      // 触发全局回调
      _globalOptions.onReady?.(clodop);
    } catch (err) {
      const loadError = err instanceof Error ? err : new Error(String(err));
      debugLog('加载失败:', loadError.message);

      error.value = loadError;
      status.value = CLodopStatus.Error;
      isReady.value = false;
      isLoading.value = false;
      printer.value = null;
      rawCLodop.value = null;

      // 触发全局回调
      _globalOptions.onError?.(loadError);
    }
  }

  /**
   * 手动重新加载
   */
  async function reload(): Promise<void> {
    debugLog('手动重新加载');
    // 重置状态
    isReady.value = false;
    printer.value = null;
    rawCLodop.value = null;
    version.value = '';
    await doLoad();
  }

  // 生命周期钩子
  onMounted(() => {
    if (mergedOptions.autoLoad) {
      doLoad();
    }
  });

  onUnmounted(() => {
    // 清理回调，避免内存泄漏
    if (rawCLodop.value) {
      rawCLodop.value.On_Return = null;
      rawCLodop.value.On_Return_Remain = false;
      rawCLodop.value.On_Broadcast = null;
      rawCLodop.value.On_Broadcast_Remain = false;
    }
    debugLog('组件卸载，已清理回调');
  });

  return {
    printer: readonly(printer) as Readonly<ShallowRef<CLodopPrinter | null>>,
    rawCLodop: readonly(rawCLodop) as Readonly<ShallowRef<CLodopRaw | null>>,
    status: readonly(status),
    isReady: readonly(isReady),
    isLoading: readonly(isLoading),
    error: readonly(error) as Readonly<Ref<Error | null>>,
    version: readonly(version),
    reload,
  };
}

