/**
 * C-Lodop 脚本动态加载器
 *
 * 功能：
 * - 从 C-Lodop 本地服务动态加载 CLodopfuncs.js
 * - 支持多 URL 降级（优先 8000 端口，降级到 18000 端口）
 * - 支持超时控制
 * - 支持 HTTPS 端口检测
 * - 避免重复加载
 */

import type { CLodopRaw } from './types';

/** 加载状态 */
interface LoadState {
  /** 是否正在加载 */
  loading: boolean;
  /** 是否已加载成功 */
  loaded: boolean;
  /** 当前加载的 URL */
  loadedUrl: string | null;
  /** 创建的 script 元素 */
  scriptElement: HTMLScriptElement | null;
}

/** 默认脚本 URL 列表（按优先级排序） */
export const DEFAULT_SCRIPT_URLS: string[] = [
  'http://localhost:8000/CLodopfuncs.js?priority=1',
  'http://localhost:18000/CLodopfuncs.js?priority=0',
];

/** HTTPS 环境下的默认 URL */
export const DEFAULT_HTTPS_URLS: string[] = [
  'https://localhost:8443/CLodopfuncs.js?priority=1',
  'https://localhost:18443/CLodopfuncs.js?priority=0',
];

/** 内部加载状态 */
const state: LoadState = {
  loading: false,
  loaded: false,
  loadedUrl: null,
  scriptElement: null,
};

/**
 * 检测当前页面是否为 HTTPS 环境
 */
export function isHttpsEnv(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'https:';
}

/**
 * 获取默认的脚本 URL 列表
 * 根据当前环境自动选择 HTTP 或 HTTPS 端口
 */
export function getDefaultUrls(): string[] {
  return isHttpsEnv() ? DEFAULT_HTTPS_URLS : DEFAULT_SCRIPT_URLS;
}

/**
 * 尝试加载单个脚本 URL
 * @param url 脚本地址
 * @param timeout 超时时间（毫秒）
 * @returns Promise，成功 resolve，失败 reject
 */
function loadSingleScript(url: string, timeout: number): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    // 检查是否已经有同 URL 的 script
    const existing = document.querySelector(`script[src="${url}"]`);
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = url;
    script.type = 'text/javascript';

    let timer: ReturnType<typeof setTimeout> | null = null;
    let settled = false;

    const cleanup = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    script.onload = () => {
      if (settled) return;
      settled = true;
      cleanup();
      state.scriptElement = script;
      state.loadedUrl = url;
      resolve();
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      // 加载失败时移除 script 元素
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      reject(new Error(`[CLodop] 脚本加载失败: ${url}`));
    };

    // 超时处理
    timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      // 超时时移除 script 元素
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      reject(new Error(`[CLodop] 脚本加载超时 (${timeout}ms): ${url}`));
    }, timeout);

    document.head.appendChild(script);
  });
}

/**
 * 等待 CLODOP 对象就绪
 * CLodopfuncs.js 加载后，需要等待 WebSocket 连接建立
 * @param timeout 超时时间（毫秒）
 * @returns Promise<CLodopRaw>
 */
function waitForCLodopReady(timeout: number): Promise<CLodopRaw> {
  return new Promise<CLodopRaw>((resolve, reject) => {
    // 如果已经就绪，直接返回
    const existingCLodop = window.getCLodop?.() ?? window.CLODOP;
    if (existingCLodop) {
      resolve(existingCLodop);
      return;
    }

    const timer = setTimeout(() => {
      window.On_CLodop_Opened = null;
      reject(new Error(`[CLodop] C-Lodop 服务在 ${timeout}ms 内未响应，请检查服务是否启动。`));
    }, timeout);

    // 通过 C-Lodop 的回调机制等待就绪
    window.On_CLodop_Opened = (clodop: CLodopRaw) => {
      clearTimeout(timer);
      window.On_CLodop_Opened = null;
      resolve(clodop);
    };
  });
}

/**
 * 从多个 URL 依次尝试加载 CLodopfuncs.js
 *
 * 加载逻辑：
 * 1. 按 urls 顺序逐个尝试加载
 * 2. 某个 URL 加载成功后，等待 CLODOP 对象初始化
 * 3. 所有 URL 都失败时抛出错误
 *
 * @param urls 脚本 URL 列表（按优先级排序）
 * @param timeout 单个 URL 的超时时间（毫秒）
 * @returns Promise<CLodopRaw> 加载成功的 CLODOP 实例
 *
 * @example
 * ```ts
 * const clodop = await loadCLodopScript();
 * console.log('版本:', clodop.VERSION);
 * ```
 */
export async function loadCLodopScript(
  urls?: string[],
  timeout: number = 10000
): Promise<CLodopRaw> {
  // 如果已经加载过，直接返回
  if (state.loaded) {
    const clodop = window.getCLodop?.() ?? window.CLODOP;
    if (clodop) return clodop;
  }

  // 防止并发加载
  if (state.loading) {
    return waitForCLodopReady(timeout);
  }

  state.loading = true;

  const scriptUrls = urls ?? getDefaultUrls();
  const errors: Error[] = [];

  for (const url of scriptUrls) {
    try {
      await loadSingleScript(url, Math.min(timeout, 5000));
      state.loaded = true;
      state.loading = false;

      // 脚本加载成功后，等待 CLODOP 初始化
      const clodop = await waitForCLodopReady(timeout);
      return clodop;
    } catch (err) {
      errors.push(err as Error);
      continue;
    }
  }

  state.loading = false;

  // 所有 URL 都失败
  const errorMessages = errors.map((e) => e.message).join('\n');
  throw new Error(
    `[CLodop] 所有脚本 URL 加载失败，请确认 C-Lodop 服务是否启动。\n` +
    `尝试过的地址：\n${scriptUrls.map((u) => `  - ${u}`).join('\n')}\n` +
    `错误详情：\n${errorMessages}`
  );
}

/**
 * 卸载已加载的 CLodop 脚本
 * 用于重新加载或清理
 */
export function unloadCLodopScript(): void {
  if (state.scriptElement && state.scriptElement.parentNode) {
    state.scriptElement.parentNode.removeChild(state.scriptElement);
  }
  state.loading = false;
  state.loaded = false;
  state.loadedUrl = null;
  state.scriptElement = null;
}

/**
 * 获取当前加载状态
 */
export function getLoadState(): Readonly<LoadState> {
  return { ...state };
}

/**
 * 检查 C-Lodop 服务是否可用（通过检测端口连通性）
 * @param host 主机地址
 * @param port 端口号
 * @param timeout 超时时间（毫秒）
 * @returns Promise<boolean>
 */
export function checkServiceAvailable(
  host: string = 'localhost',
  port: number = 8000,
  timeout: number = 3000
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const protocol = isHttpsEnv() ? 'https' : 'http';
    const url = `${protocol}://${host}:${port}/CLodopfuncs.js?checkonly=1&t=${Date.now()}`;

    const script = document.createElement('script');
    let timer: ReturnType<typeof setTimeout> | null = null;
    let settled = false;

    const done = (available: boolean) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (script.parentNode) script.parentNode.removeChild(script);
      resolve(available);
    };

    script.onload = () => done(true);
    script.onerror = () => done(false);
    timer = setTimeout(() => done(false), timeout);

    script.src = url;
    document.head.appendChild(script);
  });
}

