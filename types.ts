/**
 * C-Lodop Vue 3 插件 - 类型定义
 *
 * 包含所有枚举、接口和类型声明
 */

// =====================================================================
//  全局类型声明
// =====================================================================

declare global {
  interface Window {
    CLODOP: CLodopRaw;
    LODOP: CLodopRaw;
    CLODOP2015_7028: CLodopRaw;
    getCLodop: () => CLodopRaw;
    CLODOP_OK_Priority: number;
    On_CLodop_Opened: ((clodop: CLodopRaw) => void) | null;
  }
}

// =====================================================================
//  原始 CLODOP 接口
// =====================================================================

/** 原始打印机信息 */
export interface RawPrinterInfo {
  name: string;
  DriverName: string;
  PortName: string;
  Orientation: string;
  PaperSize: string;
  PaperLength: string;
  PaperWidth: string;
  Copies: string;
  DefaultSource: string;
  PrintQuality: string;
  Color: string;
  Duplex: string;
  FormName: string;
  Comment: string;
  pagelist: Array<{ name: string }>;
  subdevlist: Array<{ id: string; name: string; [key: string]: any }>;
}

/** 原始 CLODOP 对象接口（内部使用） */
export interface CLodopRaw {
  // -- 属性 --
  VERSION: string;
  CVERSION: string;
  VERSION_EXT?: boolean;
  Result: any;
  On_Return: ((taskId: string, result: any) => void) | null;
  On_Return_Remain: boolean;
  On_Broadcast: ((result: string) => void) | null;
  On_Broadcast_Remain: boolean;
  Printers: {
    default: string;
    list: RawPrinterInfo[];
  };
  Priority: number;
  SocketOpened: boolean;
  SocketEnable: boolean;
  strHostURI: string;
  blIslocal: boolean;
  blWorking: boolean;
  blOneByone: boolean;
  OBO_Mode: number;
  NoClearAfterPrint: boolean;
  blTmpSelectedIndex: string | number | null;
  PageDataEx: Record<string, any>;

  // -- 初始化 --
  PRINT_INIT: (taskName?: string) => boolean;
  PRINT_INITA: (top?: any, left?: any, width?: any, height?: any, taskName?: string) => boolean;
  SET_PRINT_PAPER: (top?: any, left?: any, width?: any, height?: any, taskName?: string) => boolean;

  // -- 页面/打印机设置 --
  SET_PRINT_PAGESIZE: (orient?: number, width?: number, height?: number, pageName?: string) => void;
  SET_PRINTER_INDEX: (nameOrIndex: string | number, keyModeName?: string) => boolean;
  SET_PRINTER_INDEXA: (nameOrIndex: string | number) => boolean;
  SET_PRINT_COPIES: (copies: number) => boolean;
  SET_PRINT_MODE: (modeType: string, modeValue: any) => any;
  SET_LICENSES: (companyName: string, license: string, licenseA?: string, licenseB?: string) => void;

  // -- 样式设置 --
  SET_PRINT_STYLE: (styleName: string, value: any) => void;
  SET_PRINT_STYLEA: (itemNo: number | string, key: string, value: any) => boolean;
  SET_PRINT_PROPERTY: (itemNo: number | string, pageType: number, hOrient: number, vOrient: number) => void;
  SET_PRINT_PROPERTYA: (itemName: string, pageType: number, hOrient: number, vOrient: number) => void;
  SET_PRINT_TEXT_STYLE: (itemNo: number | string, fontName: string, size: number, bold: number, italic: number, underline: number, alignment: number) => void;
  SET_PRINT_TEXT_STYLEA: (itemNo: number | string, fontName: string, size: number, bold: number, italic: number, underline: number, alignment: number, color: any) => void;
  SET_PRINT_TEXT_STYLEB: (itemNo: number | string, fontName: string, size: number, bold: number, italic: number, underline: number, alignment: number, color: any) => void;

  // -- 预览/显示/保存模式 --
  SET_PREVIEW_WINDOW: (dispMode?: number, toolMode?: number, directPrint?: boolean, width?: number, height?: number, buttonCaption?: string) => void;
  SET_PREVIEW_MODE: (modeValue: any) => void;
  SET_SHOW_MODE: (modeType: string, modeValue: any) => void;
  SET_SAVE_MODE: (modeType: string, modeValue: any) => void;

  // -- 添加打印项 --
  ADD_PRINT_TEXT: (top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_TEXTA: (name: string, top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_HTML: (top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_HTMLA: (name: string, top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_HTM: (top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_IMAGE: (top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_TABLE: (top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_TBURL: (top: any, left: any, width: any, height: any, url: string) => boolean;
  ADD_PRINT_URL: (top: any, left: any, width: any, height: any, url: string) => boolean;
  ADD_PRINT_BARCODE: (top: any, left: any, width: any, height: any, type: string, value: string) => boolean;
  ADD_PRINT_BARCODEA: (name: string, top: any, left: any, width: any, height: any, type: string, value: string) => boolean;
  ADD_PRINT_RECT: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number) => boolean;
  ADD_PRINT_RECTA: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number, color: any) => boolean;
  ADD_PRINT_ELLIPSE: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number) => boolean;
  ADD_PRINT_ELLIPSEA: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number, color: any) => boolean;
  ADD_PRINT_LINE: (top1: any, left1: any, top2: any, left2: any, penStyle: number, penWidth: number) => boolean;
  ADD_PRINT_DNLINE: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number) => boolean;
  ADD_PRINT_DNLINEA: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number, color: any) => boolean;
  ADD_PRINT_UPLINE: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number) => boolean;
  ADD_PRINT_UPLINEA: (top: any, left: any, width: any, height: any, penStyle: number, penWidth: number, color: any) => boolean;
  ADD_PRINT_SHAPE: (shapeType: number, top: any, left: any, width: any, height: any, penStyle: number, penWidth: number, color?: any) => boolean;
  ADD_PRINT_PDF: (top: any, left: any, width: any, height: any, content: string) => boolean;
  ADD_PRINT_CHART: (top: any, left: any, width: any, height: any, chartTypes: string, content: string) => boolean;
  ADD_PRINT_SETUP_BKIMG: (content: string) => boolean;
  ADD_PRINT_DATA: (dataType: string, value: any) => boolean;

  // -- 分页 --
  NEWPAGE: () => void;
  NEWPAGEA: () => void;

  // -- 输出操作 --
  PRINT: () => string | null;
  PREVIEW: (destView?: string, width?: number, height?: number, option?: number) => string | null;
  PREVIEWA: () => string | null;
  PREVIEWB: () => string | null;
  PRINTA: (printB?: boolean, view?: string) => string | null;
  PRINTB: () => string | null;
  PRINTAOK: (printIndex: string | number, copies: string | number, startNo?: number, endNo?: number, onlySelect?: boolean) => void;
  PRINT_DESIGN: () => string | null;
  PRINT_SETUP: () => string | null;
  SELECT_PRINTER: (blPrint: boolean) => boolean;
  SHOW_CHART: () => void;

  // -- 文件/格式化 --
  FORMAT: (type: string, value: string) => any;
  SAVE_TO_FILE: (fileName: string) => string | null;
  SEND_PRINT_RAWDATA: (rawData: string) => string | null;
  WRITE_FILE_TEXT: (writeMode: any, fileName: string, text: string) => string | null;
  GET_FILE_TEXT: (fileName: string) => string | null;
  IS_FILE_EXIST: (fileName: string) => string | null;
  GET_FILE_TIME: (fileName: string) => string | null;

  // -- 端口 --
  WRITE_PORT_DATA: (portName: string, data: string) => string | null;
  READ_PORT_DATA: (portName: string) => string | null;

  // -- 查询 --
  GET_SYSTEM_INFO: (infoType: string) => string | null;
  GET_DIALOG_VALUE: (type: string, preValue: string) => string | null;
  GET_VALUE: (valueType: string, valueIndex: any) => string | null;
  GET_PRINTER_COUNT: () => number;
  GET_PRINTER_NAME: (index: number | string) => string;
  GET_PAGESIZES_LIST: (printerIndex: number | string, split: string, listName?: string, nameOrId?: string) => string;
  GET_PRINT_INIFFNAME: (taskName: string) => string | null;
  DO_ACTION: (actName: string, actValue: string) => string | null;

  // -- UI 填充 --
  Create_Printer_List: (element: HTMLSelectElement, noDetail?: boolean) => void;
  Create_PageSize_List: (element: HTMLSelectElement, printerIndex: number | string) => void;

  // -- AO 桥接打印 --
  SET_BRIDGE_INDEX: (value: string) => boolean;
  Get_AOPrinters_List: (driverNameOrIndex: string | number, listName?: string, split?: string) => string;
  Get_AOBridges_List: (driverNameOrIndex: string | number, listName?: string, split?: string) => string;
  Get_AOBridge_List: (listName?: string, split?: string) => string;
  Get_AOBridge_SubPrinters_List: (bridgeNameOrIndex: string | number, listName?: string, split?: string, driverNameOrIndex?: string | number) => string;
  Get_AOBridge_SubPrinters_PageSize_List: (bridgeNameOrIndex: string | number, subPrinterNameOrIndex: string | number, split?: string, driverNameOrIndex?: string | number) => string;

  // -- 连接 --
  OpenWebSocket: () => void;
  DoInit: () => void;

  [key: string]: any;
}

// =====================================================================
//  枚举定义
// =====================================================================

/** 纸张方向 */
export enum Orientation {
  /** 纵向 */
  Portrait = 1,
  /** 横向 */
  Landscape = 2,
  /** 纵向，固定纸张（不随打印机设置变化） */
  PortraitFixed = 3,
}

/** 线条/边框样式 */
export enum PenStyle {
  /** 实线 */
  Solid = 0,
  /** 虚线 */
  Dash = 1,
  /** 点线 */
  Dot = 2,
  /** 点划线 */
  DashDot = 3,
  /** 双点划线 */
  DashDotDot = 4,
}

/** 文本水平对齐方式 */
export enum Alignment {
  /** 左对齐 */
  Left = 1,
  /** 居中 */
  Center = 2,
  /** 右对齐 */
  Right = 3,
}

/** 条码/二维码类型 */
export enum BarcodeType {
  /** 128A 编码 */
  Code128A = '128A',
  /** 128B 编码 */
  Code128B = '128B',
  /** 128C 编码（纯数字） */
  Code128C = '128C',
  /** 128 自动编码 */
  Code128Auto = '128Auto',
  /** EAN-8 */
  EAN8 = 'EAN8',
  /** EAN-13（商品条码） */
  EAN13 = 'EAN13',
  /** EAN-128A */
  EAN128A = 'EAN128A',
  /** EAN-128B */
  EAN128B = 'EAN128B',
  /** EAN-128C */
  EAN128C = 'EAN128C',
  /** Code 39 */
  Code39 = '39',
  /** Code 39 扩展 */
  Code39Extended = '39Extended',
  /** 交叉 25 码 */
  Interleaved25 = '2_5interleaved',
  /** Code 93 */
  Code93 = '93',
  /** Code 93 扩展 */
  Code93Extended = '93Extended',
  /** Codabar 码 */
  Codabar = 'Codabar',
  /** QR 二维码 */
  QRCode = 'QRCode',
  /** PDF417 二维码 */
  PDF417 = 'PDF417',
  /** DataMatrix 二维码 */
  DataMatrix = 'DataMatrix',
}

/** 图形类型 */
export enum ShapeType {
  /** 上对角线（左下->右上） */
  UpLine = 0,
  /** 下对角线（左上->右下） */
  DownLine = 1,
  /** 矩形 */
  Rectangle = 2,
  /** 椭圆 */
  Ellipse = 3,
}

/** 打印项类型 */
export enum ItemPageType {
  /** 普通项 */
  Normal = 0,
  /** 页眉页脚 */
  HeaderFooter = 1,
  /** 页眉 */
  Header = 2,
  /** 页脚 */
  Footer = 3,
}

/** 水平位置对齐 */
export enum HorizontalOrient {
  /** 左 */
  Left = 0,
  /** 居中 */
  Center = 1,
  /** 右 */
  Right = 2,
  /** 铺满 */
  Full = 3,
}

/** 垂直位置对齐 */
export enum VerticalOrient {
  /** 上 */
  Top = 0,
  /** 居中 */
  Center = 1,
  /** 下 */
  Bottom = 2,
  /** 铺满 */
  Full = 3,
}

/** 预览窗口显示模式 */
export enum PreviewDispMode {
  /** 全屏 */
  FullScreen = 0,
  /** 窗口模式 */
  Windowed = 1,
  /** 自适应模式 */
  Auto = 2,
}

/** 文件写入模式 */
export enum FileWriteMode {
  /** 覆盖 */
  Overwrite = 1,
  /** 追加 */
  Append = 2,
}

/**
 * 打印模式类型（SET_PRINT_MODE 的 modeType 参数）
 *
 * SET_PRINT_MODE 是通用键值透传接口，modeType 存入 PageData 后
 * 随打印数据发送到 C-Lodop 服务端解析。
 *
 * print.js 客户端仅特殊处理：
 * - NoClearAfterPrint（同步设置本地属性）— 源码 print.js:1141
 * - 含 WINDOW_DEF / CONTROL_PRINTER 的（立即发送服务端）— 源码 print.js:1143-1145
 * - PRINT_START_PAGE / PRINT_END_PAGE（PRINTAOK 内部调用）— 源码 print.js:1899-1901
 *
 * 此枚举仅包含 print.js 源码中有据可查的值。
 * 其他 modeType 可直接传字符串：printer.setMode('xxx', value)
 */
export enum PrintModeType {
  /** 起始页码 — print.js:1899 PRINTAOK 内部调用 */
  PrintStartPage = 'PRINT_START_PAGE',
  /** 结束页码 — print.js:1901 PRINTAOK 内部调用 */
  PrintEndPage = 'PRINT_END_PAGE',
  /** 打印后不清除数据 — print.js:1141 客户端同步设置 NoClearAfterPrint 属性 */
  NoClearAfterPrint = 'NOCLEAR_AFTER_PRINT',
}

/** SET_PRINT_STYLEA 的 key 常量 */
export enum StyleAKey {
  FontName = 'FontName',
  FontSize = 'FontSize',
  FontColor = 'FontColor',
  Bold = 'Bold',
  Italic = 'Italic',
  Underline = 'Underline',
  Alignment = 'Alignment',
  ItemType = 'ItemType',
  HOrient = 'HOrient',
  VOrient = 'VOrient',
  Disabled = 'Disabled',
  Angle = 'Angle',
  AutoWrap = 'AutoWrap',
  LeftMargin = 'LeftMargin',
  RightMargin = 'RightMargin',
  TopMargin = 'TopMargin',
  BottomMargin = 'BottomMargin',
  PenStyle = 'PenStyle',
  PenWidth = 'PenWidth',
  Stretch = 'Stretch',
  ReadOnly = 'ReadOnly',
  Linked = 'Linked',
  ContentVName = 'ContentVName',
  LinePosition = 'LinePosition',
  QRCodeVersion = 'QRCodeVersion',
  QRCodeErrorLevel = 'QRCodeErrorLevel',
}

/** 对角线打印项配置 */
export interface DiagonalLineItemOptions extends Rect {
  /** 线条样式（默认实线） */
  penStyle?: PenStyle;
  /** 线条宽度（默认 1） */
  penWidth?: number;
  /** 颜色值 */
  color?: string | number;
}

// =====================================================================
//  接口定义
// =====================================================================

/** 位置和尺寸（支持数值和字符串如 '100%'） */
export interface Rect {
  /** 距顶部距离（单位：px 或百分比字符串如 '10%'） */
  top: number | string;
  /** 距左侧距离 */
  left: number | string;
  /** 宽度 */
  width: number | string;
  /** 高度 */
  height: number | string;
}

/** 文本打印项配置 */
export interface TextItemOptions extends Rect {
  /** 文本内容 */
  content: string;
  /** 打印项名称（可选，用于后续通过名称设置样式） */
  name?: string;
}

/** HTML 打印项配置 */
export interface HtmlItemOptions extends Rect {
  /** HTML 内容 */
  content: string;
  /** 打印项名称 */
  name?: string;
}

/**
 * 图片打印项配置
 *
 * ADD_PRINT_IMAGE（print.js:1459）接受 HTML `<img>` 标签字符串或本地文件路径。
 *
 * content 支持以下格式（addImage 方法会自动识别并生成正确的 `<img>` 标签）：
 * - **Base64**：`data:image/jpg;base64,XXXX`（格式标识须与实际格式一致）
 * - **URL**：`http://...` 或 `https://...`（同域直接使用，跨域需加 crossOrigin）
 * - **本地路径**：`C:\test.jpg`
 * - **HTML img 标签**：`<img src="..." />`（直接透传，不做任何处理）
 *
 * 支持的图片格式：bmp、jpg、jpeg、gif、png、ico、emf、wmf
 */
export interface ImageItemOptions extends Rect {
  /**
   * 图片内容
   *
   * 自动识别格式：
   * - `data:image/...` → Base64 图片，生成 `<img src="data:...">`
   * - `http://` / `https://` → URL 图片，生成 `<img src="..." crossOrigin="anonymous">`
   * - `<img` 开头 → HTML 标签直接透传
   * - 其他 → 视为本地文件路径，生成 `<img src="file:///...">`
   */
  content: string;
}

/** 条码打印项配置 */
export interface BarcodeItemOptions extends Rect {
  /** 条码类型 */
  type: BarcodeType | string;
  /** 条码值 */
  value: string;
  /** 打印项名称 */
  name?: string;
}

/** 矩形打印项配置 */
export interface RectItemOptions extends Rect {
  /** 线条样式（默认实线） */
  penStyle?: PenStyle;
  /** 线条宽度（默认 1） */
  penWidth?: number;
  /** 颜色值（如 '#FF0000' 或数值） */
  color?: string | number;
}

/** 线条打印项配置 */
export interface LineItemOptions {
  /** 起点 Y 坐标 */
  top1: number | string;
  /** 起点 X 坐标 */
  left1: number | string;
  /** 终点 Y 坐标 */
  top2: number | string;
  /** 终点 X 坐标 */
  left2: number | string;
  /** 线条样式 */
  penStyle?: PenStyle;
  /** 线条宽度 */
  penWidth?: number;
}

/** 图形打印项配置 */
export interface ShapeItemOptions extends Rect {
  /** 图形类型 */
  shapeType: ShapeType;
  /** 线条样式 */
  penStyle?: PenStyle;
  /** 线条宽度 */
  penWidth?: number;
  /** 颜色值 */
  color?: string | number;
}

/** 图表打印项配置 */
export interface ChartItemOptions extends Rect {
  /** 图表类型 */
  chartType: string;
  /** 图表数据（HTML 格式） */
  content: string;
}

/**
 * PDF 打印项配置
 *
 * content 接受本地文件路径或 Base64 字符串。
 * 远程 URL 不可直接传入（print.js:1488 会拦截），
 * 请使用 CLodopPrinter.addPdfFromUrl() 或 fetchPdfAsBase64() 先转换。
 */
export interface PdfItemOptions extends Rect {
  /** PDF 内容（本地文件路径或 Base64 字符串，不支持远程 URL） */
  content: string;
}

/** URL 打印项配置 */
export interface UrlItemOptions extends Rect {
  /** 页面 URL */
  url: string;
}

/** 表格打印项配置 */
export interface TableItemOptions extends Rect {
  /** 表格 HTML 内容或 URL */
  content: string;
}

/** 纸张大小配置 */
export interface PageSizeOptions {
  /** 纸张方向 */
  orientation?: Orientation;
  /** 纸张宽度（单位：0.1mm，如 2100 = 210mm = A4 宽） */
  width?: number;
  /** 纸张高度（单位：0.1mm，如 2970 = 297mm = A4 高） */
  height?: number;
  /** 纸张名称（如 'A4'、'100*50' 等，优先于宽高） */
  name?: string;
}

/** 预览窗口配置 */
export interface PreviewWindowOptions {
  /** 显示模式 */
  dispMode?: PreviewDispMode | number;
  /** 工具栏模式（按位标志） */
  toolMode?: number;
  /** 是否默认直接打印 */
  directPrint?: boolean;
  /** 窗口宽度 */
  width?: number;
  /** 窗口高度 */
  height?: number;
  /** 打印按钮文字 */
  buttonCaption?: string;
}

/** 文本样式配置 */
export interface TextStyleOptions {
  /** 字体名称 */
  fontName?: string;
  /** 字号 */
  fontSize?: number;
  /** 是否加粗 */
  bold?: boolean;
  /** 是否斜体 */
  italic?: boolean;
  /** 是否下划线 */
  underline?: boolean;
  /** 对齐方式 */
  alignment?: Alignment;
  /** 字体颜色 */
  color?: string | number;
}

/** 打印项样式配置 */
export interface ItemStyleOptions {
  /** 字体名称 */
  fontName?: string;
  /** 字号 */
  fontSize?: number;
  /** 加粗（0=否，1=是） */
  bold?: number | boolean;
  /** 斜体（0=否，1=是） */
  italic?: number | boolean;
  /** 下划线（0=否，1=是） */
  underline?: number | boolean;
  /** 对齐方式 */
  alignment?: Alignment;
  /** 字体颜色 */
  fontColor?: string | number;
  /** 打印项类型（页眉/页脚等） */
  itemType?: ItemPageType;
  /** 水平对齐 */
  hOrient?: HorizontalOrient;
  /** 垂直对齐 */
  vOrient?: VerticalOrient;
  /** 是否禁用（0=否，1=是） */
  disabled?: number | boolean;
  /** 角度旋转 */
  angle?: number;
  /** 是否自动换行 */
  autoWrap?: boolean;
  /** 左边距（内边距） */
  leftMargin?: number;
  /** 右边距（内边距） */
  rightMargin?: number;
  /** 上边距（内边距） */
  topMargin?: number;
  /** 下边距（内边距） */
  bottomMargin?: number;
  /** 自定义属性 */
  [key: string]: any;
}

/** 打印机信息 */
export interface PrinterInfo {
  /** 打印机序号 */
  index: number;
  /** 打印机名称 */
  name: string;
  /** 驱动名称 */
  driverName: string;
  /** 端口名称 */
  portName: string;
  /** 默认方向 */
  orientation: number;
  /** 纸张大小代码 */
  paperSize: number;
  /** 纸张长度（0.1mm） */
  paperLength: number;
  /** 纸张宽度（0.1mm） */
  paperWidth: number;
  /** 默认份数 */
  copies: number;
  /** 打印质量（DPI） */
  printQuality: number;
  /** 是否彩色 */
  isColor: boolean;
  /** 是否支持双面 */
  isDuplex: boolean;
  /** 当前纸张名称 */
  formName: string;
  /** 支持的纸张列表 */
  pageSizes: string[];
  /** 是否为默认打印机 */
  isDefault: boolean;
}

/** 许可证配置 */
export interface LicenseOptions {
  /** 公司名称 */
  companyName: string;
  /** 主许可证 */
  license: string;
  /** 许可证 A */
  licenseA?: string;
  /** 许可证 B */
  licenseB?: string;
}

/** 异步操作结果 */
export interface TaskResult {
  /** 任务 ID */
  taskId: string;
  /** 返回值 */
  value: any;
}

// =====================================================================
//  插件配置接口
// =====================================================================

/** C-Lodop 服务端点配置 */
export interface CLodopEndpoint {
  /** 主机地址（默认 localhost） */
  host?: string;
  /** HTTP 端口 */
  httpPort: number;
  /** WebSocket 端口（通常与 HTTP 端口相同） */
  wsPort?: number;
}

/** Vue 插件选项 */
export interface CLodopPluginOptions {
  /**
   * C-Lodop 服务脚本 URL 列表
   * 默认尝试: ['http://localhost:8000/CLodopfuncs.js?priority=1', 'http://localhost:18000/CLodopfuncs.js?priority=0']
   */
  scriptUrls?: string[];

  /**
   * 加载超时时间（毫秒），默认 10000
   */
  timeout?: number;

  /**
   * 是否在插件安装时自动加载脚本，默认 true
   */
  autoLoad?: boolean;

  /**
   * 许可证配置
   */
  license?: LicenseOptions;

  /**
   * 脚本加载成功回调
   */
  onReady?: (clodop: CLodopRaw) => void;

  /**
   * 脚本加载失败回调
   */
  onError?: (error: Error) => void;

  /**
   * 是否启用调试日志
   */
  debug?: boolean;
}

/** CLodop 连接状态 */
export enum CLodopStatus {
  /** 未初始化 */
  Idle = 'idle',
  /** 正在加载脚本 */
  Loading = 'loading',
  /** 已就绪 */
  Ready = 'ready',
  /** 加载失败 */
  Error = 'error',
}

