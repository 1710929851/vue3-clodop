/**
 * vue3-clodop 工具函数
 *
 * 提供 PDF 二进制转 Base64 等辅助能力，
 * 解决远程 PDF 因跨域无法直接通过 ADD_PRINT_PDF 打印的问题。
 *
 * ## CORS 说明
 *
 * `fetchPdfAsBase64` 使用浏览器 fetch API，受同源策略约束。
 * 若目标服务器未设置 `Access-Control-Allow-Origin` 响应头，
 * 浏览器会拦截请求（与 C-Lodop 无关，是浏览器安全策略）。
 *
 * 三种解决方案：
 * 1. 同源 / 已配 CORS 的 URL → 直接使用 fetchPdfAsBase64
 * 2. 第三方跨域 URL → 通过自己的后端代理中转，再用 fetchPdfAsBase64 请求代理接口
 * 3. 后端直接返回 ArrayBuffer / Blob → 用 blobToBase64 转换
 */

/**
 * 将 Uint8Array 转换为 Base64 字符串
 *
 * 移植自 C-Lodop 官方示例 demoGetBASE64 的逻辑，
 * 使用分块处理避免 call stack 溢出（大文件安全）。
 *
 * @param data 二进制数据
 * @returns Base64 编码字符串
 */
export function arrayBufferToBase64(data: Uint8Array): string {
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < data.length; i += chunkSize) {
    parts.push(String.fromCharCode(...data.subarray(i, i + chunkSize)));
  }
  return btoa(parts.join(''));
}

/**
 * 将 Blob 转换为 Base64 字符串
 *
 * 适用于后端 API 返回 Blob / Response.blob() 的场景，
 * 省去手动 FileReader 的样板代码。
 *
 * @param blob Blob 对象（如 fetch response.blob()）
 * @returns Base64 编码字符串
 *
 * @example
 * ```ts
 * // 后端 API 返回 PDF 文件流
 * const resp = await axios.get('/api/report/pdf', { responseType: 'blob' });
 * const base64 = await blobToBase64(resp.data);
 * printer.addPdf({ top: 0, left: 0, width: '100%', height: '100%', content: base64 });
 * ```
 */
export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  return arrayBufferToBase64(new Uint8Array(buffer));
}

/**
 * 下载远程 PDF 并转为 Base64 字符串
 *
 * C-Lodop 的 ADD_PRINT_PDF（print.js:1487）仅接受本地路径或 Base64，
 * 此方法通过 fetch 下载 PDF 二进制内容后转为 Base64。
 *
 * 基于 C-Lodop 官方示例 demoDownloadPDF 的逻辑，
 * 改用现代 fetch API + ArrayBuffer 实现。
 *
 * **CORS 注意**：浏览器 fetch 受同源策略约束。
 * 若目标 URL 跨域且服务器未配置 CORS 头，请求会被浏览器拦截。
 * 解决方案：
 * - 通过自己的后端代理中转（推荐）
 * - 后端直接返回 PDF 数据，前端用 blobToBase64 转换
 *
 * @param url PDF 的 URL 地址（需同源或服务器已配 CORS）
 * @param fetchOptions 可选的 fetch RequestInit 配置（如 headers、credentials 等）
 * @returns Base64 编码的 PDF 内容
 * @throws 网络错误、CORS 拦截或非 OK 响应时抛出异常
 *
 * @example
 * ```ts
 * // 同源 URL 或已配 CORS 的 URL
 * const base64 = await fetchPdfAsBase64('https://your-api.com/doc.pdf');
 *
 * // 通过后端代理中转跨域 PDF
 * const base64 = await fetchPdfAsBase64('/api/proxy/pdf?url=https://third-party.com/doc.pdf');
 *
 * // 携带认证信息
 * const base64 = await fetchPdfAsBase64('/api/report.pdf', {
 *   headers: { Authorization: 'Bearer token' },
 * });
 * ```
 */
export async function fetchPdfAsBase64(url: string, fetchOptions?: RequestInit): Promise<string> {
  const resp = await fetch(url, fetchOptions);
  if (!resp.ok) {
    throw new Error(`PDF 下载失败: ${resp.status} ${resp.statusText} (${url})`);
  }
  const buffer = await resp.arrayBuffer();
  return arrayBufferToBase64(new Uint8Array(buffer));
}

/**
 * 从 File 对象读取 PDF 并转为 Base64 字符串
 *
 * 适用于 `<input type="file">` 选择的本地文件。
 * 基于 C-Lodop 官方示例 demoOpenLocalPDFfile 的逻辑。
 *
 * @param file 本地 PDF File 对象
 * @returns Base64 编码的 PDF 内容
 *
 * @example
 * ```ts
 * import { readFileAsBase64 } from 'vue3-clodop';
 *
 * const input = document.querySelector<HTMLInputElement>('#pdf-input');
 * const file = input.files[0];
 * const base64 = await readFileAsBase64(file);
 * printer.addPdf({ top: 0, left: 0, width: '100%', height: '100%', content: base64 });
 * ```
 */
export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = evt.target?.result;
      if (result instanceof ArrayBuffer) {
        resolve(arrayBufferToBase64(new Uint8Array(result)));
      } else {
        reject(new Error('FileReader 未返回 ArrayBuffer'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

// =====================================================================
//  图片相关工具函数
// =====================================================================

/** 从 Content-Type 或 URL 推断图片 MIME 类型 */
function inferImageMime(contentType: string | null, url: string): string {
  if (contentType && contentType.startsWith('image/')) {
    return contentType.split(';')[0].trim();
  }
  const ext = url.split('?')[0].split('#')[0].split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
    gif: 'image/gif', bmp: 'image/bmp', ico: 'image/x-icon',
    webp: 'image/webp', svg: 'image/svg+xml',
    emf: 'image/emf', wmf: 'image/wmf',
  };
  return (ext && map[ext]) || 'image/png';
}

/**
 * 下载远程图片并转为 data URI 字符串
 *
 * 返回格式：`data:image/jpg;base64,XXXXXXXX`
 * 其中 MIME 类型从响应 Content-Type 或 URL 扩展名自动推断，
 * 确保与实际图片格式一致（C-Lodop 要求格式标识必须正确）。
 *
 * @param url 图片 URL（需同源或已配 CORS，否则走后端代理）
 * @param fetchOptions 可选的 fetch RequestInit
 * @returns data URI 字符串
 *
 * @example
 * ```ts
 * // 同源图片
 * const dataUri = await fetchImageAsDataUri('https://your-api.com/photo.jpg');
 * // → "data:image/jpeg;base64,/9j/4AAQ..."
 *
 * // 跨域图片通过后端代理
 * const dataUri = await fetchImageAsDataUri('/api/proxy/image?url=https://third-party.com/photo.png');
 * ```
 */
export async function fetchImageAsDataUri(url: string, fetchOptions?: RequestInit): Promise<string> {
  const resp = await fetch(url, fetchOptions);
  if (!resp.ok) {
    throw new Error(`图片下载失败: ${resp.status} ${resp.statusText} (${url})`);
  }
  const contentType = resp.headers.get('content-type');
  const mime = inferImageMime(contentType, url);
  const buffer = await resp.arrayBuffer();
  const base64 = arrayBufferToBase64(new Uint8Array(buffer));
  return `data:${mime};base64,${base64}`;
}

/**
 * 从 File 对象读取图片并转为 data URI 字符串
 *
 * 使用 FileReader.readAsDataURL 直接生成 `data:image/...;base64,...` 格式。
 *
 * @param file 本地图片 File 对象
 * @returns data URI 字符串
 */
export function readFileAsDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = evt.target?.result;
      if (typeof result === 'string') {
        resolve(result);
      } else {
        reject(new Error('FileReader 未返回 data URI'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
