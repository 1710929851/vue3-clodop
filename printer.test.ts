import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CLodopPrinter } from './printer';
import type { CLodopRaw } from './types';
import { PenStyle, FileWriteMode } from './types';

function createMockLodop(): CLodopRaw {
  return {
    VERSION: '6.5.9.8',
    CVERSION: '4.1.8.0',
    VERSION_EXT: true,
    Result: null,
    On_Return: null,
    On_Return_Remain: false,
    On_Broadcast: null,
    On_Broadcast_Remain: false,
    Printers: {
      default: '0',
      list: [
        {
          name: 'Test Printer',
          DriverName: 'TestDriver',
          PortName: 'USB001',
          Orientation: '1',
          PaperSize: '9',
          PaperLength: '2970',
          PaperWidth: '2100',
          Copies: '1',
          DefaultSource: '1',
          PrintQuality: '600',
          Color: '2',
          Duplex: '1',
          FormName: 'A4',
          Comment: '',
          pagelist: [{ name: 'A4' }, { name: 'A3' }],
          subdevlist: [],
        },
      ],
    },
    Priority: 1,
    SocketOpened: true,
    SocketEnable: true,
    strHostURI: 'http://localhost:8000',
    blIslocal: true,
    blWorking: false,
    blOneByone: false,
    OBO_Mode: 1,
    NoClearAfterPrint: false,
    blTmpSelectedIndex: null,
    PageDataEx: {},
    PRINT_INIT: vi.fn(() => true),
    PRINT_INITA: vi.fn(() => true),
    SET_PRINT_PAPER: vi.fn(() => true),
    SET_PRINT_PAGESIZE: vi.fn(),
    SET_PRINTER_INDEX: vi.fn(() => true),
    SET_PRINTER_INDEXA: vi.fn(() => true),
    SET_PRINT_COPIES: vi.fn(() => true),
    SET_PRINT_MODE: vi.fn(),
    SET_PRINT_STYLE: vi.fn(),
    SET_PRINT_STYLEA: vi.fn(() => true),
    SET_PRINT_PROPERTY: vi.fn(),
    SET_PRINT_PROPERTYA: vi.fn(),
    SET_PRINT_TEXT_STYLE: vi.fn(),
    SET_PRINT_TEXT_STYLEA: vi.fn(),
    SET_PRINT_TEXT_STYLEB: vi.fn(),
    SET_PREVIEW_WINDOW: vi.fn(),
    SET_PREVIEW_MODE: vi.fn(),
    SET_SHOW_MODE: vi.fn(),
    SET_SAVE_MODE: vi.fn(),
    SET_LICENSES: vi.fn(),
    ADD_PRINT_TEXT: vi.fn(() => true),
    ADD_PRINT_TEXTA: vi.fn(() => true),
    ADD_PRINT_HTML: vi.fn(() => true),
    ADD_PRINT_HTMLA: vi.fn(() => true),
    ADD_PRINT_HTM: vi.fn(() => true),
    ADD_PRINT_IMAGE: vi.fn(() => true),
    ADD_PRINT_TABLE: vi.fn(() => true),
    ADD_PRINT_TBURL: vi.fn(() => true),
    ADD_PRINT_URL: vi.fn(() => true),
    ADD_PRINT_BARCODE: vi.fn(() => true),
    ADD_PRINT_BARCODEA: vi.fn(() => true),
    ADD_PRINT_RECT: vi.fn(() => true),
    ADD_PRINT_RECTA: vi.fn(() => true),
    ADD_PRINT_ELLIPSE: vi.fn(() => true),
    ADD_PRINT_ELLIPSEA: vi.fn(() => true),
    ADD_PRINT_LINE: vi.fn(() => true),
    ADD_PRINT_DNLINE: vi.fn(() => true),
    ADD_PRINT_DNLINEA: vi.fn(() => true),
    ADD_PRINT_UPLINE: vi.fn(() => true),
    ADD_PRINT_UPLINEA: vi.fn(() => true),
    ADD_PRINT_SHAPE: vi.fn(() => true),
    ADD_PRINT_PDF: vi.fn(() => true),
    ADD_PRINT_CHART: vi.fn(() => true),
    ADD_PRINT_SETUP_BKIMG: vi.fn(() => true),
    ADD_PRINT_DATA: vi.fn(() => true),
    NEWPAGE: vi.fn(),
    NEWPAGEA: vi.fn(),
    PRINT: vi.fn(() => 'task_001'),
    PREVIEW: vi.fn(() => 'task_002'),
    PREVIEWA: vi.fn(() => 'task_003'),
    PREVIEWB: vi.fn(() => 'task_004'),
    PRINTA: vi.fn(() => 'task_005'),
    PRINTB: vi.fn(() => 'task_006'),
    PRINTAOK: vi.fn(),
    PRINT_DESIGN: vi.fn(() => 'task_007'),
    PRINT_SETUP: vi.fn(() => 'task_008'),
    SELECT_PRINTER: vi.fn(() => true),
    SHOW_CHART: vi.fn(),
    FORMAT: vi.fn(() => '2026-03-09'),
    SAVE_TO_FILE: vi.fn(() => 'task_009'),
    SEND_PRINT_RAWDATA: vi.fn(() => 'task_010'),
    WRITE_FILE_TEXT: vi.fn(() => 'task_011'),
    GET_FILE_TEXT: vi.fn(() => 'file content'),
    IS_FILE_EXIST: vi.fn(() => '1'),
    GET_FILE_TIME: vi.fn(() => '2026-03-09 10:00:00'),
    WRITE_PORT_DATA: vi.fn(() => 'task_012'),
    READ_PORT_DATA: vi.fn(() => 'port data'),
    GET_SYSTEM_INFO: vi.fn(() => 'system info'),
    GET_DIALOG_VALUE: vi.fn(() => 'dialog value'),
    GET_VALUE: vi.fn(() => 'some value'),
    GET_PRINTER_COUNT: vi.fn(() => 1),
    GET_PRINTER_NAME: vi.fn(() => 'Test Printer'),
    GET_PAGESIZES_LIST: vi.fn(() => 'A4\nA3\nB5'),
    GET_PRINT_INIFFNAME: vi.fn(() => 'config.ini'),
    DO_ACTION: vi.fn(() => 'action result'),
    Create_Printer_List: vi.fn(),
    Create_PageSize_List: vi.fn(),
    SET_BRIDGE_INDEX: vi.fn(() => true),
    Get_AOPrinters_List: vi.fn(() => 'AO Printer 1\nAO Printer 2'),
    Get_AOBridges_List: vi.fn(() => 'Bridge 1\nBridge 2'),
    Get_AOBridge_List: vi.fn(() => 'Bridge A\nBridge B'),
    Get_AOBridge_SubPrinters_List: vi.fn(() => 'SubPrinter 1\nSubPrinter 2'),
    Get_AOBridge_SubPrinters_PageSize_List: vi.fn(() => 'A4\nA3'),
    OpenWebSocket: vi.fn(),
    DoInit: vi.fn(),
  } as unknown as CLodopRaw;
}

describe('CLodopPrinter', () => {
  let mockLodop: CLodopRaw;
  let printer: CLodopPrinter;

  beforeEach(() => {
    mockLodop = createMockLodop();
    printer = new CLodopPrinter(mockLodop);
  });

  // ===================================================================
  //  属性访问
  // ===================================================================

  describe('属性访问', () => {
    it('version 返回版本号', () => {
      expect(printer.version).toBe('6.5.9.8');
    });

    it('cVersion 返回扩展版本号', () => {
      expect(printer.cVersion).toBe('4.1.8.0');
    });

    it('raw 返回原始 CLODOP 实例', () => {
      expect(printer.raw).toBe(mockLodop);
    });

    it('lastItemIndex 初始为 0', () => {
      expect(printer.lastItemIndex).toBe(0);
    });

    it('lastResult 返回 Result 属性', () => {
      mockLodop.Result = 'ok';
      expect(printer.lastResult).toBe('ok');
    });
  });

  // ===================================================================
  //  连接状态
  // ===================================================================

  describe('连接状态', () => {
    it('isSocketOpened 返回 WebSocket 连接状态', () => {
      expect(printer.isSocketOpened).toBe(true);
    });

    it('isSocketEnabled 返回 WebSocket 启用状态', () => {
      expect(printer.isSocketEnabled).toBe(true);
    });

    it('isLocal 返回本地模式状态', () => {
      expect(printer.isLocal).toBe(true);
    });

    it('isBusy 返回工作状态', () => {
      expect(printer.isBusy).toBe(false);
      mockLodop.blWorking = true;
      expect(printer.isBusy).toBe(true);
    });

    it('hostURI 返回服务地址', () => {
      expect(printer.hostURI).toBe('http://localhost:8000');
    });

    it('isIdle() 返回空闲状态', () => {
      expect(printer.isIdle()).toBe(true);
      mockLodop.blWorking = true;
      expect(printer.isIdle()).toBe(false);
    });

    it('reconnectWebSocket 调用 OpenWebSocket', () => {
      printer.reconnectWebSocket();
      expect(mockLodop.OpenWebSocket).toHaveBeenCalled();
    });
  });

  // ===================================================================
  //  打印机管理
  // ===================================================================

  describe('打印机管理', () => {
    it('getPrinterCount 返回打印机数量', () => {
      expect(printer.getPrinterCount()).toBe(1);
    });

    it('getPrinterName 返回打印机名称', () => {
      expect(printer.getPrinterName(0)).toBe('Test Printer');
    });

    it('getPrinters 返回格式化的打印机列表', () => {
      const printers = printer.getPrinters();
      expect(printers).toHaveLength(1);
      expect(printers[0].name).toBe('Test Printer');
      expect(printers[0].isDefault).toBe(true);
      expect(printers[0].pageSizes).toEqual(['A4', 'A3']);
    });

    it('getDefaultPrinter 返回默认打印机', () => {
      const p = printer.getDefaultPrinter();
      expect(p).toBeDefined();
      expect(p!.name).toBe('Test Printer');
    });

    it('findPrinter 模糊搜索', () => {
      expect(printer.findPrinter('test')).toBeDefined();
      expect(printer.findPrinter('nonexistent')).toBeUndefined();
    });

    it('getPageSizes 返回纸张列表', () => {
      const sizes = printer.getPageSizes();
      expect(sizes).toEqual(['A4', 'A3', 'B5']);
    });
  });

  // ===================================================================
  //  初始化
  // ===================================================================

  describe('初始化', () => {
    it('init 调用 PRINT_INIT 并重置计数器', () => {
      printer.addText({ top: 0, left: 0, width: 100, height: 30, content: 'test' });
      expect(printer.lastItemIndex).toBe(1);
      const result = printer.init('测试任务');
      expect(mockLodop.PRINT_INIT).toHaveBeenCalledWith('测试任务');
      expect(printer.lastItemIndex).toBe(0);
      expect(result).toBe(printer);
    });

    it('initWithMargin 调用 PRINT_INITA', () => {
      printer.initWithMargin(10, 10, 200, 300, '带边距任务');
      expect(mockLodop.PRINT_INITA).toHaveBeenCalledWith(10, 10, 200, 300, '带边距任务');
    });
  });

  // ===================================================================
  //  页面设置
  // ===================================================================

  describe('页面设置', () => {
    it('setPageSize 调用 SET_PRINT_PAGESIZE', () => {
      printer.setPageSize({ orientation: 1, width: 2100, height: 2970, name: 'A4' });
      expect(mockLodop.SET_PRINT_PAGESIZE).toHaveBeenCalledWith(1, 2100, 2970, 'A4');
    });

    it('setPrinter 调用 SET_PRINTER_INDEX', () => {
      printer.setPrinter('Test Printer');
      expect(mockLodop.SET_PRINTER_INDEX).toHaveBeenCalledWith('Test Printer');
    });

    it('setFallbackPrinter 调用 SET_PRINTER_INDEXA', () => {
      printer.setFallbackPrinter('Backup');
      expect(mockLodop.SET_PRINTER_INDEXA).toHaveBeenCalledWith('Backup');
    });

    it('setCopies 调用 SET_PRINT_COPIES', () => {
      printer.setCopies(3);
      expect(mockLodop.SET_PRINT_COPIES).toHaveBeenCalledWith(3);
    });

    it('setLicenses 调用 SET_LICENSES', () => {
      printer.setLicenses({ companyName: 'TestCo', license: 'ABC', licenseA: 'A', licenseB: 'B' });
      expect(mockLodop.SET_LICENSES).toHaveBeenCalledWith('TestCo', 'ABC', 'A', 'B');
    });
  });

  // ===================================================================
  //  添加打印项 — 已有方法
  // ===================================================================

  describe('添加打印项（已有方法）', () => {
    it('addText 无名称', () => {
      printer.addText({ top: 10, left: 20, width: 200, height: 30, content: '测试文本' });
      expect(mockLodop.ADD_PRINT_TEXT).toHaveBeenCalledWith(10, 20, 200, 30, '测试文本');
      expect(printer.lastItemIndex).toBe(1);
    });

    it('addText 有名称', () => {
      printer.addText({ top: 10, left: 20, width: 200, height: 30, content: '测试', name: 'title' });
      expect(mockLodop.ADD_PRINT_TEXTA).toHaveBeenCalledWith('title', 10, 20, 200, 30, '测试');
    });

    it('addHtml', () => {
      printer.addHtml({ top: 0, left: 0, width: '100%', height: '100%', content: '<h1>Test</h1>' });
      expect(mockLodop.ADD_PRINT_HTML).toHaveBeenCalled();
      expect(printer.lastItemIndex).toBe(1);
    });

    it('addHtm', () => {
      printer.addHtm({ top: 0, left: 0, width: 200, height: 100, content: '<p>HTM</p>' });
      expect(mockLodop.ADD_PRINT_HTM).toHaveBeenCalled();
    });

    it('addImage', () => {
      printer.addImage({ top: 0, left: 0, width: 100, height: 100, content: 'data:image/png;base64,xxx' });
      expect(mockLodop.ADD_PRINT_IMAGE).toHaveBeenCalled();
    });

    it('addBarcode 无名称', () => {
      printer.addBarcode({ top: 0, left: 0, width: 200, height: 60, type: 'QRCode', value: 'hello' });
      expect(mockLodop.ADD_PRINT_BARCODE).toHaveBeenCalledWith(0, 0, 200, 60, 'QRCode', 'hello');
    });

    it('addBarcode 有名称', () => {
      printer.addBarcode({ top: 0, left: 0, width: 200, height: 60, type: 'QRCode', value: 'hello', name: 'qr1' });
      expect(mockLodop.ADD_PRINT_BARCODEA).toHaveBeenCalledWith('qr1', 0, 0, 200, 60, 'QRCode', 'hello');
    });

    it('addRect 无颜色', () => {
      printer.addRect({ top: 0, left: 0, width: 100, height: 50 });
      expect(mockLodop.ADD_PRINT_RECT).toHaveBeenCalledWith(0, 0, 100, 50, PenStyle.Solid, 1);
    });

    it('addRect 有颜色', () => {
      printer.addRect({ top: 0, left: 0, width: 100, height: 50, color: '#FF0000' });
      expect(mockLodop.ADD_PRINT_RECTA).toHaveBeenCalledWith(0, 0, 100, 50, PenStyle.Solid, 1, '#FF0000');
    });

    it('addEllipse', () => {
      printer.addEllipse({ top: 0, left: 0, width: 100, height: 50 });
      expect(mockLodop.ADD_PRINT_ELLIPSE).toHaveBeenCalled();
    });

    it('addLine', () => {
      printer.addLine({ top1: 0, left1: 0, top2: 100, left2: 100, penStyle: PenStyle.Dash, penWidth: 2 });
      expect(mockLodop.ADD_PRINT_LINE).toHaveBeenCalledWith(0, 0, 100, 100, PenStyle.Dash, 2);
    });

    it('addShape', () => {
      printer.addShape({ shapeType: 2, top: 0, left: 0, width: 100, height: 50, color: '#0000FF' });
      expect(mockLodop.ADD_PRINT_SHAPE).toHaveBeenCalled();
    });

    it('addTable', () => {
      printer.addTable({ top: 0, left: 0, width: 500, height: 300, content: '<table></table>' });
      expect(mockLodop.ADD_PRINT_TABLE).toHaveBeenCalled();
    });

    it('addTableUrl', () => {
      printer.addTableUrl({ top: 0, left: 0, width: 500, height: 300, url: 'http://example.com/table' });
      expect(mockLodop.ADD_PRINT_TBURL).toHaveBeenCalled();
    });

    it('addUrl', () => {
      printer.addUrl({ top: 0, left: 0, width: 500, height: 300, url: 'http://example.com' });
      expect(mockLodop.ADD_PRINT_URL).toHaveBeenCalled();
    });

    it('addPdf', () => {
      printer.addPdf({ top: 0, left: 0, width: 500, height: 700, content: 'base64content' });
      expect(mockLodop.ADD_PRINT_PDF).toHaveBeenCalled();
    });

    it('addChart', () => {
      printer.addChart({ top: 0, left: 0, width: 400, height: 300, chartType: 'bar', content: '<svg></svg>' });
      expect(mockLodop.ADD_PRINT_CHART).toHaveBeenCalled();
    });
  });

  // ===================================================================
  //  添加打印项 — 新增对角线
  // ===================================================================

  describe('添加打印项（新增对角线）', () => {
    it('addDnLine 无颜色 — 下对角线', () => {
      printer.addDnLine({ top: 0, left: 0, width: 100, height: 100 });
      expect(mockLodop.ADD_PRINT_DNLINE).toHaveBeenCalledWith(0, 0, 100, 100, PenStyle.Solid, 1);
      expect(printer.lastItemIndex).toBe(1);
    });

    it('addDnLine 有颜色', () => {
      printer.addDnLine({ top: 0, left: 0, width: 100, height: 100, color: '#FF0000', penStyle: PenStyle.Dash, penWidth: 2 });
      expect(mockLodop.ADD_PRINT_DNLINEA).toHaveBeenCalledWith(0, 0, 100, 100, PenStyle.Dash, 2, '#FF0000');
    });

    it('addUpLine 无颜色 — 上对角线', () => {
      printer.addUpLine({ top: 0, left: 0, width: 100, height: 100 });
      expect(mockLodop.ADD_PRINT_UPLINE).toHaveBeenCalledWith(0, 0, 100, 100, PenStyle.Solid, 1);
      expect(printer.lastItemIndex).toBe(1);
    });

    it('addUpLine 有颜色', () => {
      printer.addUpLine({ top: 0, left: 0, width: 100, height: 100, color: '#0000FF', penWidth: 3 });
      expect(mockLodop.ADD_PRINT_UPLINEA).toHaveBeenCalledWith(0, 0, 100, 100, PenStyle.Solid, 3, '#0000FF');
    });
  });

  // ===================================================================
  //  样式设置
  // ===================================================================

  describe('样式设置', () => {
    it('setDefaultStyle', () => {
      printer.setDefaultStyle('FontName', '宋体');
      expect(mockLodop.SET_PRINT_STYLE).toHaveBeenCalledWith('FontName', '宋体');
    });

    it('setItemStyle', () => {
      printer.setItemStyle(1, 'Bold', 1);
      expect(mockLodop.SET_PRINT_STYLEA).toHaveBeenCalledWith(1, 'Bold', 1);
    });

    it('setItemStyles 批量设置（含新增属性映射）', () => {
      printer.setItemStyles(1, {
        fontName: '黑体',
        bold: true,
        penStyle: 2,
        stretch: 1,
      });
      expect(mockLodop.SET_PRINT_STYLEA).toHaveBeenCalledWith(1, 'FontName', '黑体');
      expect(mockLodop.SET_PRINT_STYLEA).toHaveBeenCalledWith(1, 'Bold', 1);
      expect(mockLodop.SET_PRINT_STYLEA).toHaveBeenCalledWith(1, 'PenStyle', 2);
      expect(mockLodop.SET_PRINT_STYLEA).toHaveBeenCalledWith(1, 'Stretch', 1);
    });

    it('setTextStyle 无颜色', () => {
      printer.setTextStyle(1, { fontName: '宋体', fontSize: 12, bold: true });
      expect(mockLodop.SET_PRINT_TEXT_STYLE).toHaveBeenCalled();
    });

    it('setTextStyle 有颜色', () => {
      printer.setTextStyle(1, { fontName: '宋体', fontSize: 12, bold: false, color: '#FF0000' });
      expect(mockLodop.SET_PRINT_TEXT_STYLEA).toHaveBeenCalled();
    });

    it('setItemProperty', () => {
      printer.setItemProperty(1, 1, 0, 0);
      expect(mockLodop.SET_PRINT_PROPERTY).toHaveBeenCalledWith(1, 1, 0, 0);
    });
  });

  // ===================================================================
  //  打印模式
  // ===================================================================

  describe('打印模式', () => {
    it('setMode', () => {
      printer.setMode('NOCLEAR_AFTER_PRINT', true);
      expect(mockLodop.SET_PRINT_MODE).toHaveBeenCalledWith('NOCLEAR_AFTER_PRINT', true);
    });

    it('setPageRange', () => {
      printer.setPageRange(2, 5);
      expect(mockLodop.SET_PRINT_MODE).toHaveBeenCalledWith('PRINT_START_PAGE', 2);
      expect(mockLodop.SET_PRINT_MODE).toHaveBeenCalledWith('PRINT_END_PAGE', 5);
    });

    it('setPreviewWindow', () => {
      printer.setPreviewWindow({ dispMode: 1, toolMode: 0, directPrint: false, width: 800, height: 600, buttonCaption: '打印' });
      expect(mockLodop.SET_PREVIEW_WINDOW).toHaveBeenCalledWith(1, 0, false, 800, 600, '打印');
    });

    it('setPreviewMode', () => {
      printer.setPreviewMode(1);
      expect(mockLodop.SET_PREVIEW_MODE).toHaveBeenCalledWith(1);
    });

    it('setShowMode', () => {
      printer.setShowMode('LANDSCAPE_DEFROTATED', 1);
      expect(mockLodop.SET_SHOW_MODE).toHaveBeenCalledWith('LANDSCAPE_DEFROTATED', 1);
    });

    it('setSaveMode', () => {
      printer.setSaveMode('SAVEAS_IMGFILETYPE', 'jpg');
      expect(mockLodop.SET_SAVE_MODE).toHaveBeenCalledWith('SAVEAS_IMGFILETYPE', 'jpg');
    });
  });

  // ===================================================================
  //  分页
  // ===================================================================

  describe('分页', () => {
    it('newPage', () => {
      const result = printer.newPage();
      expect(mockLodop.NEWPAGE).toHaveBeenCalled();
      expect(result).toBe(printer);
    });

    it('newPageA', () => {
      printer.newPageA();
      expect(mockLodop.NEWPAGEA).toHaveBeenCalled();
    });
  });

  // ===================================================================
  //  同步输出操作
  // ===================================================================

  describe('同步输出操作', () => {
    it('print', () => {
      expect(printer.print()).toBe('task_001');
    });

    it('preview 全参数', () => {
      printer.preview('target', 800, 600, 1);
      expect(mockLodop.PREVIEW).toHaveBeenCalledWith('target', 800, 600, 1);
    });

    it('printWithDialog', () => {
      expect(printer.printWithDialog()).toBe('task_005');
    });

    it('printSilent', () => {
      expect(printer.printSilent()).toBe('task_006');
    });

    it('printDesign', () => {
      expect(printer.printDesign()).toBe('task_007');
    });

    it('printSetup', () => {
      expect(printer.printSetup()).toBe('task_008');
    });

    it('saveToFile', () => {
      expect(printer.saveToFile('C:\\output.pdf')).toBe('task_009');
    });
  });

  // ===================================================================
  //  新增 — selectPrinter / printAfterSelect
  // ===================================================================

  describe('打印机选择弹窗', () => {
    it('selectPrinter 弹窗仅选择', () => {
      printer.selectPrinter();
      expect(mockLodop.SELECT_PRINTER).toHaveBeenCalledWith(false);
    });

    it('selectPrinterAndPrint 弹窗选择后打印', () => {
      printer.selectPrinterAndPrint();
      expect(mockLodop.SELECT_PRINTER).toHaveBeenCalledWith(true);
    });

    it('printAfterSelect 确认打印', () => {
      printer.printAfterSelect(0, 2, 1, 5);
      expect(mockLodop.PRINTAOK).toHaveBeenCalledWith(0, 2, 1, 5, false);
    });
  });

  // ===================================================================
  //  异步输出操作 — 已有
  // ===================================================================

  describe('异步输出操作（已有）', () => {
    it('printAsync', async () => {
      const promise = printer.printAsync();
      mockLodop.On_Return!('tid1', 'ok');
      const result = await promise;
      expect(result).toEqual({ taskId: 'tid1', value: 'ok' });
    });

    it('previewAsync 全参数', async () => {
      const promise = printer.previewAsync('view', 800, 600, 1);
      expect(mockLodop.PREVIEW).toHaveBeenCalledWith('view', 800, 600, 1);
      mockLodop.On_Return!('tid2', 'preview_ok');
      const result = await promise;
      expect(result.value).toBe('preview_ok');
    });

    it('printWithDialogAsync', async () => {
      const promise = printer.printWithDialogAsync();
      mockLodop.On_Return!('tid3', 'dialog_ok');
      expect((await promise).value).toBe('dialog_ok');
    });

    it('printSilentAsync', async () => {
      const promise = printer.printSilentAsync();
      mockLodop.On_Return!('tid4', 'silent_ok');
      expect((await promise).value).toBe('silent_ok');
    });
  });

  // ===================================================================
  //  异步输出操作 — 新增
  // ===================================================================

  describe('异步输出操作（新增）', () => {
    it('printDesignAsync', async () => {
      const promise = printer.printDesignAsync();
      mockLodop.On_Return!('tid', 'design_ok');
      expect((await promise).value).toBe('design_ok');
    });

    it('printSetupAsync', async () => {
      const promise = printer.printSetupAsync();
      mockLodop.On_Return!('tid', 'setup_ok');
      expect((await promise).value).toBe('setup_ok');
    });

    it('saveToFileAsync', async () => {
      const promise = printer.saveToFileAsync('C:\\out.pdf');
      expect(mockLodop.SAVE_TO_FILE).toHaveBeenCalledWith('C:\\out.pdf');
      mockLodop.On_Return!('tid', 'saved');
      expect((await promise).value).toBe('saved');
    });

    it('sendRawDataAsync', async () => {
      const promise = printer.sendRawDataAsync('ESC POS DATA');
      expect(mockLodop.SEND_PRINT_RAWDATA).toHaveBeenCalledWith('ESC POS DATA');
      mockLodop.On_Return!('tid', 'sent');
      expect((await promise).value).toBe('sent');
    });

    it('writeFileAsync', async () => {
      const promise = printer.writeFileAsync('C:\\test.txt', 'hello', FileWriteMode.Overwrite);
      expect(mockLodop.WRITE_FILE_TEXT).toHaveBeenCalledWith(FileWriteMode.Overwrite, 'C:\\test.txt', 'hello');
      mockLodop.On_Return!('tid', 'written');
      expect((await promise).value).toBe('written');
    });

    it('getFileTimeAsync', async () => {
      const promise = printer.getFileTimeAsync('C:\\test.txt');
      mockLodop.On_Return!('tid', '2026-03-09');
      expect((await promise).value).toBe('2026-03-09');
    });

    it('writePortAsync', async () => {
      const promise = printer.writePortAsync('COM1', 'data');
      expect(mockLodop.WRITE_PORT_DATA).toHaveBeenCalledWith('COM1', 'data');
      mockLodop.On_Return!('tid', 'port_ok');
      expect((await promise).value).toBe('port_ok');
    });

    it('readPortAsync', async () => {
      const promise = printer.readPortAsync('COM1');
      expect(mockLodop.READ_PORT_DATA).toHaveBeenCalledWith('COM1');
      mockLodop.On_Return!('tid', 'response');
      expect((await promise).value).toBe('response');
    });

    it('getSystemInfoAsync', async () => {
      const promise = printer.getSystemInfoAsync('MachineID');
      expect(mockLodop.GET_SYSTEM_INFO).toHaveBeenCalledWith('MachineID');
      mockLodop.On_Return!('tid', 'info');
      expect((await promise).value).toBe('info');
    });

    it('getDialogValueAsync', async () => {
      const promise = printer.getDialogValueAsync('ChooseFile', '');
      expect(mockLodop.GET_DIALOG_VALUE).toHaveBeenCalledWith('ChooseFile', '');
      mockLodop.On_Return!('tid', 'C:\\file.txt');
      expect((await promise).value).toBe('C:\\file.txt');
    });

    it('getValueAsync', async () => {
      const promise = printer.getValueAsync('PageCount', 0);
      expect(mockLodop.GET_VALUE).toHaveBeenCalledWith('PageCount', 0);
      mockLodop.On_Return!('tid', '3');
      expect((await promise).value).toBe('3');
    });

    it('doActionAsync', async () => {
      const promise = printer.doActionAsync('QueryPrintStatus', '');
      expect(mockLodop.DO_ACTION).toHaveBeenCalledWith('QueryPrintStatus', '');
      mockLodop.On_Return!('tid', 'status_ok');
      expect((await promise).value).toBe('status_ok');
    });

    it('formatAsync', async () => {
      const promise = printer.formatAsync('Time:yyyy-MM-dd', 'now');
      expect(mockLodop.FORMAT).toHaveBeenCalledWith('Time:yyyy-MM-dd', 'now');
      mockLodop.On_Return!('tid', '2026-03-09');
      expect((await promise).value).toBe('2026-03-09');
    });

    it('getIniFileNameAsync', async () => {
      const promise = printer.getIniFileNameAsync('测试任务');
      expect(mockLodop.GET_PRINT_INIFFNAME).toHaveBeenCalledWith('测试任务');
      mockLodop.On_Return!('tid', 'config.ini');
      expect((await promise).value).toBe('config.ini');
    });
  });

  // ===================================================================
  //  回调注册
  // ===================================================================

  describe('回调注册', () => {
    it('onReturn 注册回调', () => {
      const cb = vi.fn();
      printer.onReturn(cb);
      expect(mockLodop.On_Return).toBe(cb);
      expect(mockLodop.On_Return_Remain).toBe(true);
    });

    it('offReturn 移除回调', () => {
      printer.onReturn(vi.fn());
      printer.offReturn();
      expect(mockLodop.On_Return).toBeNull();
      expect(mockLodop.On_Return_Remain).toBe(false);
    });

    it('onBroadcast / offBroadcast', () => {
      const cb = vi.fn();
      printer.onBroadcast(cb);
      expect(mockLodop.On_Broadcast).toBe(cb);
      expect(mockLodop.On_Broadcast_Remain).toBe(true);
      printer.offBroadcast();
      expect(mockLodop.On_Broadcast).toBeNull();
    });
  });

  // ===================================================================
  //  文件操作（同步）
  // ===================================================================

  describe('文件操作（同步）', () => {
    it('readFile', () => {
      expect(printer.readFile('C:\\test.txt')).toBe('file content');
    });

    it('writeFile', () => {
      printer.writeFile('C:\\test.txt', 'hello', FileWriteMode.Append);
      expect(mockLodop.WRITE_FILE_TEXT).toHaveBeenCalledWith(FileWriteMode.Append, 'C:\\test.txt', 'hello');
    });

    it('fileExists', () => {
      expect(printer.fileExists('C:\\test.txt')).toBe('1');
    });

    it('getFileTime', () => {
      expect(printer.getFileTime('C:\\test.txt')).toBe('2026-03-09 10:00:00');
    });
  });

  // ===================================================================
  //  端口操作
  // ===================================================================

  describe('端口操作', () => {
    it('writePort', () => {
      printer.writePort('COM1', 'hello');
      expect(mockLodop.WRITE_PORT_DATA).toHaveBeenCalledWith('COM1', 'hello');
    });

    it('readPort', () => {
      expect(printer.readPort('COM1')).toBe('port data');
    });
  });

  // ===================================================================
  //  工具方法
  // ===================================================================

  describe('工具方法', () => {
    it('formatDate', () => {
      printer.formatDate('yyyy-MM-dd', 'now');
      expect(mockLodop.FORMAT).toHaveBeenCalledWith('Time:yyyy-MM-dd', 'now');
    });

    it('format', () => {
      printer.format('isValidFormat', '2026-03-09');
      expect(mockLodop.FORMAT).toHaveBeenCalledWith('isValidFormat', '2026-03-09');
    });

    it('sendRawData', () => {
      printer.sendRawData('RAW');
      expect(mockLodop.SEND_PRINT_RAWDATA).toHaveBeenCalledWith('RAW');
    });

    it('getSystemInfo', () => {
      expect(printer.getSystemInfo('MachineID')).toBe('system info');
    });

    it('getDialogValue', () => {
      expect(printer.getDialogValue('ChooseFile', '')).toBe('dialog value');
    });

    it('getValue', () => {
      expect(printer.getValue('PageCount', 0)).toBe('some value');
    });

    it('getIniFileName', () => {
      expect(printer.getIniFileName('task')).toBe('config.ini');
    });

    it('doAction', () => {
      expect(printer.doAction('test', 'value')).toBe('action result');
    });

    it('setBackgroundImage', () => {
      printer.setBackgroundImage('img_data');
      expect(mockLodop.ADD_PRINT_SETUP_BKIMG).toHaveBeenCalledWith('img_data');
    });

    it('addProgramData', () => {
      printer.addProgramData('program_data');
      expect(mockLodop.ADD_PRINT_DATA).toHaveBeenCalledWith('ProgramData', 'program_data');
    });
  });

  // ===================================================================
  //  AO 桥接打印 — 全部新增
  // ===================================================================

  describe('AO 桥接打印', () => {
    it('setBridgeIndex', () => {
      expect(printer.setBridgeIndex('bridge_001')).toBe(true);
      expect(mockLodop.SET_BRIDGE_INDEX).toHaveBeenCalledWith('bridge_001');
    });

    it('getAOPrintersList', () => {
      const list = printer.getAOPrintersList('(AO)Client-Bridge Driver');
      expect(list).toEqual(['AO Printer 1', 'AO Printer 2']);
      expect(mockLodop.Get_AOPrinters_List).toHaveBeenCalledWith('(AO)Client-Bridge Driver', undefined, '\n');
    });

    it('getAOBridgesList', () => {
      const list = printer.getAOBridgesList(0);
      expect(list).toEqual(['Bridge 1', 'Bridge 2']);
    });

    it('getAOBridgeList', () => {
      const list = printer.getAOBridgeList();
      expect(list).toEqual(['Bridge A', 'Bridge B']);
    });

    it('getAOBridgeSubPrintersList', () => {
      const list = printer.getAOBridgeSubPrintersList('bridge_001');
      expect(list).toEqual(['SubPrinter 1', 'SubPrinter 2']);
    });

    it('getAOBridgeSubPrintersPageSizeList', () => {
      const list = printer.getAOBridgeSubPrintersPageSizeList('bridge_001', 'printer_001');
      expect(list).toEqual(['A4', 'A3']);
    });
  });

  // ===================================================================
  //  链式调用集成测试
  // ===================================================================

  describe('链式调用集成测试', () => {
    it('完整的打印流程链式调用', () => {
      const result = printer
        .init('集成测试')
        .setPageSize({ orientation: 1, width: 2100, height: 2970, name: 'A4' })
        .setPrinter('Test Printer')
        .setCopies(2)
        .addText({ top: 10, left: 10, width: 200, height: 30, content: '标题' })
        .addDnLine({ top: 40, left: 10, width: 200, height: 200, penStyle: PenStyle.Solid })
        .addUpLine({ top: 40, left: 220, width: 200, height: 200, color: '#FF0000' })
        .addBarcode({ top: 250, left: 10, width: 200, height: 100, type: 'QRCode', value: 'test' })
        .addRect({ top: 360, left: 10, width: 200, height: 50, color: '#0000FF' })
        .newPage()
        .addHtml({ top: 0, left: 0, width: '100%', height: '100%', content: '<h1>第二页</h1>' })
        .print();

      expect(mockLodop.PRINT_INIT).toHaveBeenCalledWith('集成测试');
      expect(mockLodop.SET_PRINT_PAGESIZE).toHaveBeenCalled();
      expect(mockLodop.SET_PRINTER_INDEX).toHaveBeenCalled();
      expect(mockLodop.SET_PRINT_COPIES).toHaveBeenCalledWith(2);
      expect(mockLodop.ADD_PRINT_TEXT).toHaveBeenCalled();
      expect(mockLodop.ADD_PRINT_DNLINE).toHaveBeenCalled();
      expect(mockLodop.ADD_PRINT_UPLINEA).toHaveBeenCalled();
      expect(mockLodop.ADD_PRINT_BARCODE).toHaveBeenCalled();
      expect(mockLodop.ADD_PRINT_RECTA).toHaveBeenCalled();
      expect(mockLodop.NEWPAGE).toHaveBeenCalled();
      expect(mockLodop.ADD_PRINT_HTML).toHaveBeenCalled();
      expect(mockLodop.PRINT).toHaveBeenCalled();
      expect(result).toBe('task_001');
    });

    it('lastItemIndex 正确递增', () => {
      printer
        .init('计数测试')
        .addText({ top: 0, left: 0, width: 100, height: 30, content: '1' })
        .addDnLine({ top: 0, left: 0, width: 50, height: 50 })
        .addUpLine({ top: 0, left: 0, width: 50, height: 50 })
        .addRect({ top: 0, left: 0, width: 50, height: 50 })
        .addEllipse({ top: 0, left: 0, width: 50, height: 50 });

      expect(printer.lastItemIndex).toBe(5);
    });
  });

  // ===================================================================
  //  静态方法
  // ===================================================================

  describe('静态方法', () => {
    it('onCLodopOpened 注册就绪回调', () => {
      const originalWindow = globalThis.window;
      (globalThis as any).window = { On_CLodop_Opened: null };
      const cb = vi.fn();
      CLodopPrinter.onCLodopOpened(cb);
      expect((globalThis as any).window.On_CLodop_Opened).toBe(cb);
      (globalThis as any).window = originalWindow;
    });
  });
});
