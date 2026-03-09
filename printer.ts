/**
 * C-Lodop 云打印封装类
 *
 * 提供类型安全的流式 API（Builder 模式），封装原始 CLODOP 对象的所有功能。
 * 适配 Vue 3 插件的动态加载机制，不再依赖静态 print.js 文件。
 */

import type {
  CLodopRaw,
  RawPrinterInfo,
  PrinterInfo,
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
  LicenseOptions,
  TaskResult,
} from './types';
import { fetchPdfAsBase64, readFileAsBase64, fetchImageAsDataUri, readFileAsDataUri } from './utils';
import { PenStyle, FileWriteMode } from './types';

/**
 * C-Lodop 云打印封装类
 *
 * @example
 * ```ts
 * const printer = new CLodopPrinter(clodopRaw);
 *
 * printer
 *   .init('订单打印')
 *   .setPageSize({ orientation: Orientation.Portrait, width: 2100, height: 2970, name: 'A4' })
 *   .setPrinter('TSC TTP-244 Pro')
 *   .setCopies(2)
 *   .addText({ top: 10, left: 10, width: 200, height: 30, content: '商品名称：测试' })
 *   .addBarcode({ top: 50, left: 10, width: 200, height: 100, type: BarcodeType.QRCode, value: 'https://example.com' })
 *   .newPage()
 *   .addHtml({ top: 10, left: 10, width: '100%', height: '100%', content: '<h1>第二页</h1>' })
 *   .print();
 * ```
 */
export class CLodopPrinter {
  private lodop: CLodopRaw;
  private _lastItemIndex: number = 0;

  /**
   * 创建 CLodopPrinter 实例
   * @param lodopInstance 可选，手动传入 CLODOP 实例；不传则自动从 window 获取
   * @throws 如果 CLODOP 未加载
   */
  constructor(lodopInstance?: CLodopRaw) {
    if (lodopInstance) {
      this.lodop = lodopInstance;
    } else {
      this.lodop = this.resolveLodop();
    }
  }

  // -----------------------------------------------------------------
  //  私有方法
  // -----------------------------------------------------------------

  /** 从全局获取 CLODOP 实例 */
  private resolveLodop(): CLodopRaw {
    if (typeof window === 'undefined') {
      throw new Error('[CLodopPrinter] 当前环境不支持 window 对象');
    }
    const lodop = window.getCLodop?.() ?? window.CLODOP ?? window.LODOP;
    if (!lodop) {
      throw new Error(
        '[CLodopPrinter] CLODOP 未加载。请确保 C-Lodop 服务已启动且脚本已加载。'
      );
    }
    return lodop;
  }

  /** 将布尔值转换为 0/1 */
  private boolToInt(val: boolean | number | undefined): number {
    if (val === undefined) return 0;
    if (typeof val === 'boolean') return val ? 1 : 0;
    return val;
  }

  // -----------------------------------------------------------------
  //  属性访问
  // -----------------------------------------------------------------

  /** 获取原始 CLODOP 实例（用于调用未封装的原始方法） */
  get raw(): CLodopRaw {
    return this.lodop;
  }

  /** 获取 C-Lodop 版本号 */
  get version(): string {
    return this.lodop.VERSION;
  }

  /** 获取最后一次操作的结果 */
  get lastResult(): any {
    return this.lodop.Result;
  }

  /** 获取最后添加的打印项序号（从 1 开始） */
  get lastItemIndex(): number {
    return this._lastItemIndex;
  }

  // -----------------------------------------------------------------
  //  打印机管理
  // -----------------------------------------------------------------

  /** 获取打印机数量 */
  getPrinterCount(): number {
    return this.lodop.GET_PRINTER_COUNT();
  }

  /**
   * 根据序号获取打印机名称
   * @param index 打印机序号（-1 为默认打印机）
   */
  getPrinterName(index: number): string {
    return this.lodop.GET_PRINTER_NAME(index);
  }

  /**
   * 获取打印机的指定属性
   * @param index 打印机序号（-1 为默认打印机）
   * @param property 属性名（如 'DriverName', 'PortName' 等）
   */
  getPrinterProperty(index: number, property: string): string {
    return this.lodop.GET_PRINTER_NAME(`${index}:${property}`);
  }

  /** 获取所有打印机的详细信息列表 */
  getPrinters(): PrinterInfo[] {
    const printers = this.lodop.Printers;
    if (!printers || !printers.list) return [];

    const defaultIndex = parseInt(printers.default, 10);

    return printers.list.map((raw: RawPrinterInfo, index: number) => ({
      index,
      name: raw.name,
      driverName: raw.DriverName,
      portName: raw.PortName,
      orientation: parseInt(raw.Orientation, 10),
      paperSize: parseInt(raw.PaperSize, 10),
      paperLength: parseInt(raw.PaperLength, 10),
      paperWidth: parseInt(raw.PaperWidth, 10),
      copies: parseInt(raw.Copies, 10),
      printQuality: parseInt(raw.PrintQuality, 10),
      isColor: raw.Color === '2',
      isDuplex: raw.Duplex !== '1',
      formName: raw.FormName,
      pageSizes: raw.pagelist.map((p: { name: string }) => p.name),
      isDefault: index === defaultIndex,
    }));
  }

  /** 获取默认打印机信息 */
  getDefaultPrinter(): PrinterInfo | undefined {
    return this.getPrinters().find((p) => p.isDefault);
  }

  /**
   * 根据名称查找打印机
   * @param keyword 打印机名称（支持模糊匹配）
   */
  findPrinter(keyword: string): PrinterInfo | undefined {
    const lowerKeyword = keyword.toLowerCase();
    return this.getPrinters().find((p) => p.name.toLowerCase().includes(lowerKeyword));
  }

  /**
   * 获取指定打印机支持的纸张列表
   * @param printerIndex 打印机序号或名称（-1 为默认打印机）
   */
  getPageSizes(printerIndex: number | string = -1): string[] {
    const result = this.lodop.GET_PAGESIZES_LIST(printerIndex, '\n');
    if (!result) return [];
    return result.split('\n').filter(Boolean);
  }

  /**
   * 将打印机列表填充到 HTML <select> 元素
   * @param selectElement 目标 <select> 元素
   */
  fillPrinterSelect(selectElement: HTMLSelectElement): this {
    this.lodop.Create_Printer_List(selectElement);
    return this;
  }

  /**
   * 将纸张列表填充到 HTML <select> 元素
   * @param selectElement 目标 <select> 元素
   * @param printerIndex 打印机序号或名称
   */
  fillPageSizeSelect(selectElement: HTMLSelectElement, printerIndex: number | string = -1): this {
    this.lodop.Create_PageSize_List(selectElement, printerIndex);
    return this;
  }

  // -----------------------------------------------------------------
  //  初始化
  // -----------------------------------------------------------------

  /**
   * 初始化打印任务
   * @param taskName 打印任务名称（可选）
   */
  init(taskName?: string): this {
    this._lastItemIndex = 0;
    this.lodop.PRINT_INIT(taskName);
    return this;
  }

  /**
   * 初始化打印任务（带纸张边距）
   * @param top 上边距
   * @param left 左边距
   * @param width 纸张宽度
   * @param height 纸张高度
   * @param taskName 打印任务名称
   */
  initWithMargin(
    top: number | string,
    left: number | string,
    width: number | string,
    height: number | string,
    taskName?: string
  ): this {
    this._lastItemIndex = 0;
    this.lodop.PRINT_INITA(top, left, width, height, taskName);
    return this;
  }

  // -----------------------------------------------------------------
  //  页面设置
  // -----------------------------------------------------------------

  /**
   * 设置纸张大小
   * @param options 纸张大小配置
   *
   * @example
   * ```ts
   * // A4 纸张
   * printer.setPageSize({ orientation: Orientation.Portrait, width: 2100, height: 2970, name: 'A4' });
   * // 标签纸 100mm x 50mm
   * printer.setPageSize({ orientation: Orientation.Portrait, width: 1000, height: 500 });
   * ```
   */
  setPageSize(options: PageSizeOptions): this {
    this.lodop.SET_PRINT_PAGESIZE(
      options.orientation,
      options.width,
      options.height,
      options.name
    );
    return this;
  }

  /**
   * 设置当前使用的打印机
   * @param nameOrIndex 打印机名称或序号（-1 为默认打印机）
   */
  setPrinter(nameOrIndex: string | number): this {
    this.lodop.SET_PRINTER_INDEX(nameOrIndex as any);
    return this;
  }

  /**
   * 设置备用打印机（主打印机不存在时使用）
   * @param nameOrIndex 打印机名称或序号
   */
  setFallbackPrinter(nameOrIndex: string | number): this {
    this.lodop.SET_PRINTER_INDEXA(nameOrIndex as any);
    return this;
  }

  /**
   * 设置打印份数
   * @param copies 份数
   */
  setCopies(copies: number): this {
    this.lodop.SET_PRINT_COPIES(copies);
    return this;
  }

  /**
   * 设置许可证
   * @param options 许可证配置
   */
  setLicenses(options: LicenseOptions): this {
    this.lodop.SET_LICENSES(
      options.companyName,
      options.license,
      options.licenseA,
      options.licenseB
    );
    return this;
  }

  // -----------------------------------------------------------------
  //  添加打印项
  // -----------------------------------------------------------------

  /**
   * 添加文本打印项
   * @param options 文本配置
   */
  addText(options: TextItemOptions): this {
    if (options.name) {
      this.lodop.ADD_PRINT_TEXTA(options.name, options.top, options.left, options.width, options.height, options.content);
    } else {
      this.lodop.ADD_PRINT_TEXT(options.top, options.left, options.width, options.height, options.content);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加超文本打印项（自动分页）
   * @param options HTML 配置
   */
  addHtml(options: HtmlItemOptions): this {
    if (options.name) {
      this.lodop.ADD_PRINT_HTMLA(options.name, options.top, options.left, options.width, options.height, options.content);
    } else {
      this.lodop.ADD_PRINT_HTML(options.top, options.left, options.width, options.height, options.content);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加超文本打印项（不自动分页，超出截断）
   * @param options HTML 配置
   */
  addHtm(options: HtmlItemOptions): this {
    this.lodop.ADD_PRINT_HTM(options.top, options.left, options.width, options.height, options.content);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加图片打印项
   *
   * 自动识别 content 格式并生成正确的 `<img>` 标签传给 ADD_PRINT_IMAGE（print.js:1459）：
   * - `data:image/...` → Base64 图片（格式标识须与实际格式一致）
   * - `http(s)://...` → URL 图片（自动加 crossOrigin="anonymous" 解决跨域）
   * - `<img` 开头 → HTML 标签直接透传（用户完全控制）
   * - 其他 → 本地文件路径
   *
   * 支持的图片格式：bmp、jpg、jpeg、gif、png、ico、emf、wmf
   *
   * @param options 图片配置
   *
   * @example
   * ```ts
   * // Base64（注意 data:image/jpg 的格式须与实际一致）
   * printer.addImage({ top: 0, left: 0, width: 200, height: 200, content: 'data:image/png;base64,iVBOR...' });
   *
   * // URL（自动加 crossOrigin）
   * printer.addImage({ top: 0, left: 0, width: 200, height: 200, content: 'https://example.com/photo.jpg' });
   *
   * // 自定义 HTML img 标签
   * printer.addImage({ top: 0, left: 0, width: 200, height: 200, content: '<img src="..." width="200px" />' });
   *
   * // 本地文件路径
   * printer.addImage({ top: 0, left: 0, width: 200, height: 200, content: 'C:\\test.jpg' });
   * ```
   */
  addImage(options: ImageItemOptions): this {
    const html = CLodopPrinter.buildImgHtml(options.content, options.width, options.height);
    this.lodop.ADD_PRINT_IMAGE(options.top, options.left, options.width, options.height, html);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 从远程 URL 下载图片并以 Base64 方式添加为打印项
   *
   * 解决跨域图片问题：先通过 fetch 下载图片二进制 → 转 data URI → 传给 ADD_PRINT_IMAGE。
   * 与 addImage 的自动 crossOrigin 不同，此方法完全绕过浏览器 CORS 限制
   * （前提是 URL 同源或走后端代理）。
   *
   * @param url 图片 URL（需同源或已配 CORS，否则请走后端代理）
   * @param rect 打印区域
   * @param fetchOptions 可选的 fetch RequestInit 配置
   *
   * @example
   * ```ts
   * // 通过后端代理下载跨域图片
   * await printer.addImageFromUrl('/api/proxy/image?url=https://third-party.com/photo.jpg', rect);
   * printer.preview();
   * ```
   */
  async addImageFromUrl(
    url: string,
    rect: { top: number | string; left: number | string; width: number | string; height: number | string },
    fetchOptions?: RequestInit,
  ): Promise<this> {
    const dataUri = await fetchImageAsDataUri(url, fetchOptions);
    const html = `<img src="${dataUri}" />`;
    this.lodop.ADD_PRINT_IMAGE(rect.top, rect.left, rect.width, rect.height, html);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 从本地 File 对象读取图片并添加为打印项
   *
   * @param file 本地图片 File 对象（来自 `<input type="file">`）
   * @param rect 打印区域
   */
  async addImageFromFile(
    file: File,
    rect: { top: number | string; left: number | string; width: number | string; height: number | string },
  ): Promise<this> {
    const dataUri = await readFileAsDataUri(file);
    const html = `<img src="${dataUri}" />`;
    this.lodop.ADD_PRINT_IMAGE(rect.top, rect.left, rect.width, rect.height, html);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 根据 content 格式自动生成 `<img>` HTML 标签
   *
   * @internal
   */
  private static buildImgHtml(content: string, width?: number | string, height?: number | string): string {
    const trimmed = content.trim();

    if (trimmed.startsWith('<img')) {
      return trimmed;
    }

    if (trimmed.startsWith('data:image/')) {
      return `<img border="0" src="${trimmed}" />`;
    }

    if (/^https?:\/\//i.test(trimmed)) {
      const sizeAttrs: string[] = [];
      if (width !== undefined) sizeAttrs.push(`width="${width}px"`);
      if (height !== undefined) sizeAttrs.push(`height="${height}px"`);
      return `<img border="0" src="${trimmed}" crossOrigin="anonymous" ${sizeAttrs.join(' ')} />`;
    }

    return trimmed;
  }

  /**
   * 添加条码/二维码打印项
   * @param options 条码配置
   */
  addBarcode(options: BarcodeItemOptions): this {
    if (options.name) {
      this.lodop.ADD_PRINT_BARCODEA(options.name, options.top, options.left, options.width, options.height, options.type, options.value);
    } else {
      this.lodop.ADD_PRINT_BARCODE(options.top, options.left, options.width, options.height, options.type, options.value);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加矩形打印项
   * @param options 矩形配置
   */
  addRect(options: RectItemOptions): this {
    if (options.color !== undefined) {
      this.lodop.ADD_PRINT_RECTA(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1, options.color);
    } else {
      this.lodop.ADD_PRINT_RECT(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加椭圆打印项
   * @param options 椭圆配置
   */
  addEllipse(options: RectItemOptions): this {
    if (options.color !== undefined) {
      this.lodop.ADD_PRINT_ELLIPSEA(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1, options.color);
    } else {
      this.lodop.ADD_PRINT_ELLIPSE(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加线条打印项
   * @param options 线条配置（两点坐标）
   */
  addLine(options: LineItemOptions): this {
    this.lodop.ADD_PRINT_LINE(
      options.top1, options.left1, options.top2, options.left2,
      options.penStyle ?? PenStyle.Solid,
      options.penWidth ?? 1
    );
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加下对角线（左上到右下）
   * @param options 对角线配置（矩形区域）
   */
  addDnLine(options: DiagonalLineItemOptions): this {
    if (options.color !== undefined) {
      this.lodop.ADD_PRINT_DNLINEA(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1, options.color);
    } else {
      this.lodop.ADD_PRINT_DNLINE(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加上对角线（左下到右上）
   * @param options 对角线配置（矩形区域）
   */
  addUpLine(options: DiagonalLineItemOptions): this {
    if (options.color !== undefined) {
      this.lodop.ADD_PRINT_UPLINEA(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1, options.color);
    } else {
      this.lodop.ADD_PRINT_UPLINE(options.top, options.left, options.width, options.height, options.penStyle ?? PenStyle.Solid, options.penWidth ?? 1);
    }
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加图形打印项（通用方法）
   * @param options 图形配置
   */
  addShape(options: ShapeItemOptions): this {
    this.lodop.ADD_PRINT_SHAPE(
      options.shapeType, options.top, options.left, options.width, options.height,
      options.penStyle ?? PenStyle.Solid,
      options.penWidth ?? 1,
      options.color
    );
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加表格打印项（HTML 内容）
   * @param options 表格配置
   */
  addTable(options: TableItemOptions): this {
    this.lodop.ADD_PRINT_TABLE(options.top, options.left, options.width, options.height, options.content);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加表格打印项（URL 方式）
   * @param options URL 配置
   */
  addTableUrl(options: UrlItemOptions): this {
    this.lodop.ADD_PRINT_TBURL(options.top, options.left, options.width, options.height, options.url);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加 URL 页面打印项
   * @param options URL 配置
   */
  addUrl(options: UrlItemOptions): this {
    this.lodop.ADD_PRINT_URL(options.top, options.left, options.width, options.height, options.url);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加 PDF 打印项
   *
   * content 参数接受本地文件路径或 Base64 字符串。
   * **远程 URL 不可直接传入**（print.js:1488 会拦截），
   * 请使用 {@link addPdfFromUrl} 或先调用 {@link fetchPdfAsBase64} 转换。
   *
   * @param options PDF 配置（content 为本地路径或 Base64）
   */
  addPdf(options: PdfItemOptions): this {
    this.lodop.ADD_PRINT_PDF(options.top, options.left, options.width, options.height, options.content);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 从远程 URL 下载 PDF 并添加为打印项
   *
   * C-Lodop 的 ADD_PRINT_PDF 无法直接加载跨域远程 URL，
   * 此方法先通过 fetch 下载 PDF 二进制内容并转为 Base64，
   * 再调用 ADD_PRINT_PDF。
   *
   * 基于 C-Lodop 官方示例 demoDownloadPDF 的逻辑。
   *
   * **注意**：此方法为异步方法，会中断链式调用。
   * 建议在链式调用之前先获取 Base64，或使用此方法后重新开始链式调用。
   *
   * **CORS 注意**：浏览器 fetch 受同源策略约束。
   * 跨域 URL 需要服务器配置 CORS 头，否则请通过后端代理中转。
   *
   * @param url PDF 的 URL 地址（需同源或服务器已配 CORS）
   * @param rect 打印区域 { top, left, width, height }
   * @param fetchOptions 可选的 fetch RequestInit 配置
   * @returns Promise，resolve 后返回 this 以继续链式调用
   *
   * @example
   * ```ts
   * // 同源或已配 CORS 的 URL
   * await printer.addPdfFromUrl('https://your-api.com/doc.pdf', rect);
   *
   * // 跨域 PDF 通过后端代理
   * await printer.addPdfFromUrl('/api/proxy/pdf?url=https://third-party.com/doc.pdf', rect);
   * ```
   */
  async addPdfFromUrl(
    url: string,
    rect: { top: number | string; left: number | string; width: number | string; height: number | string },
    fetchOptions?: RequestInit,
  ): Promise<this> {
    const base64 = await fetchPdfAsBase64(url, fetchOptions);
    this.lodop.ADD_PRINT_PDF(rect.top, rect.left, rect.width, rect.height, base64);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 从本地 File 对象读取 PDF 并添加为打印项
   *
   * 适用于 `<input type="file">` 选取的文件。
   * 基于 C-Lodop 官方示例 demoOpenLocalPDFfile 的逻辑。
   *
   * @param file 本地 PDF File 对象
   * @param rect 打印区域 { top, left, width, height }
   * @returns Promise，resolve 后返回 this 以继续链式调用
   */
  async addPdfFromFile(
    file: File,
    rect: { top: number | string; left: number | string; width: number | string; height: number | string },
  ): Promise<this> {
    const base64 = await readFileAsBase64(file);
    this.lodop.ADD_PRINT_PDF(rect.top, rect.left, rect.width, rect.height, base64);
    this._lastItemIndex++;
    return this;
  }

  /**
   * 添加图表打印项
   * @param options 图表配置
   */
  addChart(options: ChartItemOptions): this {
    this.lodop.ADD_PRINT_CHART(options.top, options.left, options.width, options.height, options.chartType, options.content);
    this._lastItemIndex++;
    return this;
  }

  // -----------------------------------------------------------------
  //  样式设置
  // -----------------------------------------------------------------

  /**
   * 设置默认样式（影响后续添加的所有打印项）
   * @param styleName 样式名称
   * @param value 样式值
   */
  setDefaultStyle(styleName: string, value: any): this {
    this.lodop.SET_PRINT_STYLE(styleName, value);
    return this;
  }

  /**
   * 设置指定打印项的样式
   * @param itemNo 打印项序号（1 开始）或名称；0 表示最后一个
   * @param key 样式属性名
   * @param value 样式值
   */
  setItemStyle(itemNo: number | string, key: string, value: any): this {
    this.lodop.SET_PRINT_STYLEA(itemNo, key, value);
    return this;
  }

  /**
   * 批量设置指定打印项的样式
   * @param itemNo 打印项序号或名称
   * @param styles 样式对象
   */
  setItemStyles(itemNo: number | string, styles: ItemStyleOptions): this {
    const styleMap: Record<string, string> = {
      fontName: 'FontName',
      fontSize: 'FontSize',
      bold: 'Bold',
      italic: 'Italic',
      underline: 'Underline',
      alignment: 'Alignment',
      fontColor: 'FontColor',
      itemType: 'ItemType',
      hOrient: 'HOrient',
      vOrient: 'VOrient',
      disabled: 'Disabled',
      angle: 'Angle',
      autoWrap: 'AutoWrap',
      leftMargin: 'LeftMargin',
      rightMargin: 'RightMargin',
      topMargin: 'TopMargin',
      bottomMargin: 'BottomMargin',
      penStyle: 'PenStyle',
      penWidth: 'PenWidth',
      stretch: 'Stretch',
      readOnly: 'ReadOnly',
      linked: 'Linked',
      contentVName: 'ContentVName',
      linePosition: 'LinePosition',
      qrCodeVersion: 'QRCodeVersion',
      qrCodeErrorLevel: 'QRCodeErrorLevel',
    };

    for (const [key, value] of Object.entries(styles)) {
      if (value === undefined) continue;
      const lodopKey = styleMap[key] || key;
      const finalValue = typeof value === 'boolean' ? this.boolToInt(value) : value;
      this.lodop.SET_PRINT_STYLEA(itemNo, lodopKey, finalValue);
    }
    return this;
  }

  /**
   * 设置指定打印项的文本样式（快捷方法）
   * @param itemNo 打印项序号或名称
   * @param style 文本样式配置
   */
  setTextStyle(itemNo: number | string, style: TextStyleOptions): this {
    if (style.color !== undefined) {
      this.lodop.SET_PRINT_TEXT_STYLEA(
        itemNo,
        style.fontName ?? '',
        style.fontSize ?? 0,
        this.boolToInt(style.bold),
        this.boolToInt(style.italic),
        this.boolToInt(style.underline),
        style.alignment ?? 0,
        style.color
      );
    } else {
      this.lodop.SET_PRINT_TEXT_STYLE(
        itemNo,
        style.fontName ?? '',
        style.fontSize ?? 0,
        this.boolToInt(style.bold),
        this.boolToInt(style.italic),
        this.boolToInt(style.underline),
        style.alignment ?? 0
      );
    }
    return this;
  }

  /**
   * 设置打印项的页面属性（页眉/页脚/位置对齐）
   */
  setItemProperty(
    itemNo: number | string,
    pageType: number,
    hOrient: number,
    vOrient: number
  ): this {
    this.lodop.SET_PRINT_PROPERTY(itemNo, pageType, hOrient, vOrient);
    return this;
  }

  // -----------------------------------------------------------------
  //  打印模式
  // -----------------------------------------------------------------

  /**
   * 设置打印模式
   *
   * 本方法是通用键值透传接口：modeType 会被存入 PageData 字典，
   * 随打印数据一起发送到 C-Lodop 本地服务端解析。
   *
   * **print.js 客户端仅特殊处理以下 3 种（源码 print.js:1135-1156）：**
   * - `'NOCLEAR_AFTER_PRINT'`：同步设置 NoClearAfterPrint 属性（print.js:1141）
   * - 含 `'WINDOW_DEF'` 的：立即发送 onlysetprint 指令（print.js:1144）
   * - 含 `'CONTROL_PRINTER'` 的：立即发送 onlysetprint 指令（print.js:1145）
   *
   * **print.js 内部使用（源码 print.js:1899-1901）：**
   * - `'PRINT_START_PAGE'` / `'PRINT_END_PAGE'`：PRINTAOK 设置起止页码
   *
   * 其他 modeType 字符串均透传至 C-Lodop 服务端，print.js 中无定义。
   *
   * @param modeType 模式类型（大小写不敏感，内部转小写存储）
   * @param modeValue 模式值
   */
  setMode(modeType: string, modeValue: any): this {
    this.lodop.SET_PRINT_MODE(modeType, modeValue);
    return this;
  }

  /**
   * 设置打印起止页码
   * @param startPage 起始页（从 1 开始）
   * @param endPage 结束页
   */
  setPageRange(startPage: number, endPage: number): this {
    if (startPage > 0) this.lodop.SET_PRINT_MODE('PRINT_START_PAGE', startPage);
    if (endPage > 0) this.lodop.SET_PRINT_MODE('PRINT_END_PAGE', endPage);
    return this;
  }

  /**
   * 设置预览窗口参数
   * @param options 预览窗口配置
   */
  setPreviewWindow(options: PreviewWindowOptions): this {
    this.lodop.SET_PREVIEW_WINDOW(
      options.dispMode,
      options.toolMode,
      options.directPrint,
      options.width,
      options.height,
      options.buttonCaption
    );
    return this;
  }

  /** 设置预览模式 */
  setPreviewMode(modeValue: any): this {
    this.lodop.SET_PREVIEW_MODE(modeValue);
    return this;
  }

  /** 设置显示模式 */
  setShowMode(modeType: string, modeValue: any): this {
    this.lodop.SET_SHOW_MODE(modeType, modeValue);
    return this;
  }

  /** 设置保存模式 */
  setSaveMode(modeType: string, modeValue: any): this {
    this.lodop.SET_SAVE_MODE(modeType, modeValue);
    return this;
  }

  /** 设置背景图（打印维护/设计用） */
  setBackgroundImage(content: string): this {
    this.lodop.ADD_PRINT_SETUP_BKIMG(content);
    return this;
  }

  /** 添加打印程序数据 */
  addProgramData(value: any): this {
    this.lodop.ADD_PRINT_DATA('ProgramData', value);
    return this;
  }

  // -----------------------------------------------------------------
  //  分页
  // -----------------------------------------------------------------

  /** 强制分页（新页继承当前页面设置） */
  newPage(): this {
    this.lodop.NEWPAGE();
    return this;
  }

  /** 强制分页（A 模式，独立页码序列） */
  newPageA(): this {
    this.lodop.NEWPAGEA();
    return this;
  }

  // -----------------------------------------------------------------
  //  输出操作（同步）
  // -----------------------------------------------------------------

  /**
   * 直接打印（静默，无弹窗）
   * @returns 任务 ID，失败返回 null
   */
  print(): string | null {
    return this.lodop.PRINT();
  }

  /**
   * 打印预览
   * @param target 预览目标（iframe name 或空）
   * @param width 预览窗口宽度
   * @param height 预览窗口高度
   * @param option 预览选项
   */
  preview(target?: string, width?: number, height?: number, option?: number): string | null {
    return this.lodop.PREVIEW(target, width, height, option);
  }

  /** 弹出打印对话框 */
  printWithDialog(): string | null {
    return this.lodop.PRINTA();
  }

  /** 后台静默打印（无 UI 阻塞） */
  printSilent(): string | null {
    return this.lodop.PRINTB();
  }

  /** 打印设计（仅限本地服务） */
  printDesign(): string | null {
    return this.lodop.PRINT_DESIGN();
  }

  /** 打印维护/设置（仅限本地服务） */
  printSetup(): string | null {
    return this.lodop.PRINT_SETUP();
  }

  /**
   * 弹出内置打印机选择弹窗（不执行打印，仅选择）
   * @returns 是否成功弹出
   */
  selectPrinter(): boolean {
    return this.lodop.SELECT_PRINTER(false);
  }

  /**
   * 弹出内置打印机选择弹窗（选择后执行打印）
   * @returns 是否成功弹出
   */
  selectPrinterAndPrint(): boolean {
    return this.lodop.SELECT_PRINTER(true);
  }

  /**
   * 打印机选择确认后执行打印（内部方法，配合 selectPrinter 使用）
   * @param printerIndex 打印机序号
   * @param copies 打印份数
   * @param startPage 起始页码（0=全部）
   * @param endPage 结束页码（0=全部）
   */
  printAfterSelect(printerIndex: string | number, copies: string | number, startPage: number = 0, endPage: number = 0): void {
    this.lodop.PRINTAOK(printerIndex, copies, startPage, endPage, false);
  }

  /**
   * 保存为文件（仅限本地服务）
   * @param fileName 文件路径
   */
  saveToFile(fileName: string): string | null {
    return this.lodop.SAVE_TO_FILE(fileName);
  }

  // -----------------------------------------------------------------
  //  输出操作（异步 Promise）
  // -----------------------------------------------------------------

  /** 直接打印（异步，等待打印结果） */
  printAsync(): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.PRINT();
    });
  }

  /** 打印预览（异步） */
  previewAsync(target?: string, width?: number, height?: number, option?: number): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.PREVIEW(target, width, height, option);
    });
  }

  /** 弹出打印对话框并打印（异步） */
  printWithDialogAsync(): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.PRINTA();
    });
  }

  /** 后台静默打印（异步） */
  printSilentAsync(): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.PRINTB();
    });
  }

  /** 打印设计（异步） */
  printDesignAsync(): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.PRINT_DESIGN();
    });
  }

  /** 打印维护/设置（异步） */
  printSetupAsync(): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.PRINT_SETUP();
    });
  }

  /** 保存为文件（异步） */
  saveToFileAsync(fileName: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.SAVE_TO_FILE(fileName);
    });
  }

  /** 发送原始打印指令（异步） */
  sendRawDataAsync(rawData: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.SEND_PRINT_RAWDATA(rawData);
    });
  }

  /** 写入本地文件（异步） */
  writeFileAsync(fileName: string, text: string, mode: FileWriteMode = FileWriteMode.Overwrite): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.WRITE_FILE_TEXT(mode, fileName, text);
    });
  }

  /** 获取文件修改时间（异步） */
  getFileTimeAsync(fileName: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.GET_FILE_TIME(fileName);
    });
  }

  /** 向端口写入数据（异步） */
  writePortAsync(portName: string, data: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.WRITE_PORT_DATA(portName, data);
    });
  }

  /** 从端口读取数据（异步） */
  readPortAsync(portName: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.READ_PORT_DATA(portName);
    });
  }

  /** 获取系统信息（异步） */
  getSystemInfoAsync(infoType: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.GET_SYSTEM_INFO(infoType);
    });
  }

  /** 弹出对话框获取用户输入（异步） */
  getDialogValueAsync(type: string, preValue: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.GET_DIALOG_VALUE(type, preValue);
    });
  }

  /** 获取打印参数值（异步） */
  getValueAsync(valueType: string, valueIndex: any): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.GET_VALUE(valueType, valueIndex);
    });
  }

  /** 执行动作（异步） */
  doActionAsync(actionName: string, actionValue: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.DO_ACTION(actionName, actionValue);
    });
  }

  /** 通用 FORMAT 调用（异步） */
  formatAsync(type: string, value: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.FORMAT(type, value);
    });
  }

  /** 获取打印任务 INI 配置文件名（异步） */
  getIniFileNameAsync(taskName: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.GET_PRINT_INIFFNAME(taskName);
    });
  }

  // -----------------------------------------------------------------
  //  回调注册
  // -----------------------------------------------------------------

  /**
   * 注册打印结果回调（持久监听）
   * @param callback 回调函数 (taskId, result) => void
   */
  onReturn(callback: (taskId: string, result: any) => void): this {
    this.lodop.On_Return = callback;
    this.lodop.On_Return_Remain = true;
    return this;
  }

  /** 注册广播消息回调（持久监听） */
  onBroadcast(callback: (result: string) => void): this {
    this.lodop.On_Broadcast = callback;
    this.lodop.On_Broadcast_Remain = true;
    return this;
  }

  /** 移除打印结果回调 */
  offReturn(): this {
    this.lodop.On_Return = null;
    this.lodop.On_Return_Remain = false;
    return this;
  }

  /** 移除广播消息回调 */
  offBroadcast(): this {
    this.lodop.On_Broadcast = null;
    this.lodop.On_Broadcast_Remain = false;
    return this;
  }

  // -----------------------------------------------------------------
  //  文件操作（仅限本地服务）
  // -----------------------------------------------------------------

  /** 读取本地文件内容 */
  readFile(fileName: string): string | null {
    return this.lodop.GET_FILE_TEXT(fileName);
  }

  /**
   * 写入本地文件
   * @param fileName 文件路径
   * @param text 文件内容
   * @param mode 写入模式，默认覆盖
   */
  writeFile(fileName: string, text: string, mode: FileWriteMode = FileWriteMode.Overwrite): string | null {
    return this.lodop.WRITE_FILE_TEXT(mode, fileName, text);
  }

  /** 检查本地文件是否存在 */
  fileExists(fileName: string): string | null {
    return this.lodop.IS_FILE_EXIST(fileName);
  }

  /** 获取文件修改时间 */
  getFileTime(fileName: string): string | null {
    return this.lodop.GET_FILE_TIME(fileName);
  }

  /** 读取文件（异步） */
  readFileAsync(fileName: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.GET_FILE_TEXT(fileName);
    });
  }

  /** 检查文件是否存在（异步） */
  fileExistsAsync(fileName: string): Promise<TaskResult> {
    return new Promise((resolve) => {
      this.lodop.On_Return = (taskId: string, value: any) => {
        resolve({ taskId, value });
      };
      this.lodop.IS_FILE_EXIST(fileName);
    });
  }

  // -----------------------------------------------------------------
  //  端口操作
  // -----------------------------------------------------------------

  /** 向端口写入数据 */
  writePort(portName: string, data: string): string | null {
    return this.lodop.WRITE_PORT_DATA(portName, data);
  }

  /** 从端口读取数据 */
  readPort(portName: string): string | null {
    return this.lodop.READ_PORT_DATA(portName);
  }

  // -----------------------------------------------------------------
  //  工具方法
  // -----------------------------------------------------------------

  /**
   * 格式化日期时间
   * @param format 格式字符串
   * @param value 日期值
   */
  formatDate(format: string, value: string): any {
    return this.lodop.FORMAT('Time:' + format, value);
  }

  /** 通用 FORMAT 调用 */
  format(type: string, value: string): any {
    return this.lodop.FORMAT(type, value);
  }

  /** 发送原始打印指令 */
  sendRawData(rawData: string): string | null {
    return this.lodop.SEND_PRINT_RAWDATA(rawData);
  }

  /** 获取系统信息 */
  getSystemInfo(infoType: string): string | null {
    return this.lodop.GET_SYSTEM_INFO(infoType);
  }

  /** 弹出对话框获取用户输入（仅限本地服务） */
  getDialogValue(type: string, preValue: string): string | null {
    return this.lodop.GET_DIALOG_VALUE(type, preValue);
  }

  /** 获取打印参数值 */
  getValue(valueType: string, valueIndex: any): string | null {
    return this.lodop.GET_VALUE(valueType, valueIndex);
  }

  /** 获取打印任务的 INI 配置文件名 */
  getIniFileName(taskName: string): string | null {
    return this.lodop.GET_PRINT_INIFFNAME(taskName);
  }

  /** 执行动作 */
  doAction(actionName: string, actionValue: string): string | null {
    return this.lodop.DO_ACTION(actionName, actionValue);
  }

  // -----------------------------------------------------------------
  //  连接状态
  // -----------------------------------------------------------------

  /** 获取 C-Lodop 扩展版本号 */
  get cVersion(): string {
    return this.lodop.CVERSION;
  }

  /** WebSocket 是否已连接 */
  get isSocketOpened(): boolean {
    return this.lodop.SocketOpened;
  }

  /** WebSocket 是否启用 */
  get isSocketEnabled(): boolean {
    return this.lodop.SocketEnable;
  }

  /** 是否本地模式 */
  get isLocal(): boolean {
    return this.lodop.blIslocal;
  }

  /** 是否正在执行任务 */
  get isBusy(): boolean {
    return this.lodop.blWorking;
  }

  /** 获取服务地址 */
  get hostURI(): string {
    return this.lodop.strHostURI;
  }

  /** 手动触发 WebSocket 重连 */
  reconnectWebSocket(): void {
    this.lodop.OpenWebSocket();
  }

  /**
   * 注册 C-Lodop 就绪回调（WebSocket 连接成功时触发）
   * @param callback 就绪回调
   */
  static onCLodopOpened(callback: (clodop: CLodopRaw) => void): void {
    if (typeof window !== 'undefined') {
      window.On_CLodop_Opened = callback;
    }
  }

  // -----------------------------------------------------------------
  //  AO 桥接打印
  // -----------------------------------------------------------------

  /**
   * 设置 AO 桥接打印机
   * @param bridgeValue 桥接标识值
   * @returns 是否设置成功
   */
  setBridgeIndex(bridgeValue: string): boolean {
    return this.lodop.SET_BRIDGE_INDEX(bridgeValue);
  }

  /**
   * 获取 AO 打印机列表
   * @param driverNameOrIndex 驱动名称或序号
   * @param listName 列表字段名（默认 'name'）
   * @param split 分隔符（默认换行）
   * @returns 打印机名称数组
   */
  getAOPrintersList(driverNameOrIndex: string | number, listName?: string, split: string = '\n'): string[] {
    const result = this.lodop.Get_AOPrinters_List(driverNameOrIndex, listName, split);
    if (!result) return [];
    return result.split(split).filter(Boolean);
  }

  /**
   * 获取 AO 桥接列表
   * @param driverNameOrIndex 驱动名称或序号
   * @param listName 列表字段名
   * @param split 分隔符
   * @returns 桥接名称数组
   */
  getAOBridgesList(driverNameOrIndex: string | number, listName?: string, split: string = '\n'): string[] {
    const result = this.lodop.Get_AOBridges_List(driverNameOrIndex, listName, split);
    if (!result) return [];
    return result.split(split).filter(Boolean);
  }

  /**
   * 获取默认 AO 桥接驱动的桥接列表
   * @param listName 列表字段名
   * @param split 分隔符
   * @returns 桥接名称数组
   */
  getAOBridgeList(listName?: string, split: string = '\n'): string[] {
    const result = this.lodop.Get_AOBridge_List(listName, split);
    if (!result) return [];
    return result.split(split).filter(Boolean);
  }

  /**
   * 获取桥接下的子打印机列表
   * @param bridgeNameOrIndex 桥接名称或序号
   * @param listName 列表字段名
   * @param split 分隔符
   * @param driverNameOrIndex 驱动名称或序号
   * @returns 子打印机名称数组
   */
  getAOBridgeSubPrintersList(
    bridgeNameOrIndex: string | number,
    listName?: string,
    split: string = '\n',
    driverNameOrIndex?: string | number
  ): string[] {
    const result = this.lodop.Get_AOBridge_SubPrinters_List(bridgeNameOrIndex, listName, split, driverNameOrIndex);
    if (!result) return [];
    return result.split(split).filter(Boolean);
  }

  /**
   * 获取桥接子打印机支持的纸张列表
   * @param bridgeNameOrIndex 桥接名称或序号
   * @param subPrinterNameOrIndex 子打印机名称或序号
   * @param split 分隔符
   * @param driverNameOrIndex 驱动名称或序号
   * @returns 纸张名称数组
   */
  getAOBridgeSubPrintersPageSizeList(
    bridgeNameOrIndex: string | number,
    subPrinterNameOrIndex: string | number,
    split: string = '\n',
    driverNameOrIndex?: string | number
  ): string[] {
    const result = this.lodop.Get_AOBridge_SubPrinters_PageSize_List(bridgeNameOrIndex, subPrinterNameOrIndex, split, driverNameOrIndex);
    if (!result) return [];
    return result.split(split).filter(Boolean);
  }

  // -----------------------------------------------------------------
  //  静态工具
  // -----------------------------------------------------------------

  /**
   * 检查 C-Lodop 服务是否可用
   * @param checkSocket 是否同时检查 WebSocket 连接状态（默认 false）
   */
  static isAvailable(checkSocket: boolean = false): boolean {
    if (typeof window === 'undefined') return false;
    const lodop = window.getCLodop?.() ?? window.CLODOP;
    if (!lodop) return false;
    if (checkSocket) {
      return lodop.SocketOpened === true;
    }
    return true;
  }

  /**
   * 检查当前实例是否处于空闲状态（非工作中）
   */
  isIdle(): boolean {
    return !this.lodop.blWorking;
  }
}
