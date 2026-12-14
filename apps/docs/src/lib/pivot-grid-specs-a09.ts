import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA09: Record<string, PivotSpec> = {
  'PIVO-A09-F01': [
    'One-Click CSV Export of the Current Pivot View',
    "Clicking 'Export CSV' downloads a .csv file named from the input. Its rows and columns mirror the on-screen pivot, and subtotal and grand total rows appear or disappear according to the toggles. No network request is made.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        enableCsvExport: true,
      },
      actions: {
        'Export CSV (raw)': (el: any) => {
          el.exportToCsv({ valueMode: 'raw', delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
        'Without subtotals': (el: any) => {
          el.exportToCsv({ includeSubtotals: false, delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
        'Without totals': (el: any) => {
          el.exportToCsv({ includeTotals: false, delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
      },
      events: ['war-after-export'],
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F02': [
    'Built-In Accessible Export Menu',
    'Opening the menu lists only the enabled formats. Choosing an item runs that export. Disabled formats are removed from the menu, and the menu moves when the position setting changes.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        showExportMenu: true,
        exportMenuItems: ['csv', 'xlsx', 'json', 'pdf', 'print'],
      },
      actions: {
        'Open menu': (el: any) => {
          el.openExportMenu();
        },
        'Close menu': (el: any) => {
          el.closeExportMenu();
        },
        'Only CSV and JSON': (el: any) => {
          el.exportMenuItems = ['csv', 'json'];
        },
        'All formats': (el: any) => {
          el.exportMenuItems = ['csv', 'xlsx', 'json', 'pdf', 'print'];
        },
      },
      events: ['war-export-menu-open'],
      state: (el) => JSON.stringify(el.exportMenuEntries),
    },
  ],
  'PIVO-A09-F03': [
    'CSV Formatting Options',
    "The preview panel regenerates as soon as any control changes. In flattened mode, the header shows labels such as '2024 / Q1'. In formatted mode, values appear as displayed, for example '$1,200.00'.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        csvOptions: {
          delimiter: ';',
          lineEnding: 'crlf',
          quoteMode: 'minimal',
          headerMode: 'multi',
          valueMode: 'formatted',
        },
      },
      actions: {
        Semicolons: (el: any) => {
          el.csvOptions = { ...el.csvOptions, delimiter: ';' };
        },
        Tabs: (el: any) => {
          el.csvOptions = { ...el.csvOptions, delimiter: '\t' };
        },
        'With BOM': (el: any) => {
          el.csvOptions = { ...el.csvOptions, includeBom: true };
        },
        'Flattened header': (el: any) => {
          el.csvOptions = { ...el.csvOptions, headerMode: 'flattened' };
        },
        'Quote everything': (el: any) => {
          el.csvOptions = { ...el.csvOptions, quoteMode: 'all' };
        },
        Export: (el: any) => {
          el.exportToCsv({ delivery: 'return' }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
      },
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F04': [
    'Export Scope: Visible, Fully Expanded, or Selection',
    "The 'visible' scope omits the children of collapsed groups. The 'expanded' scope includes all levels while the grid on screen stays collapsed. The 'selection' scope exports only the selected cells together with their header context.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 0,
        selection: { mode: 'cell' },
      },
      actions: {
        'Scope visible': (el: any) => {
          el.exportToCsv({ scope: 'visible', delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
        'Scope expanded': (el: any) => {
          el.exportToCsv({ scope: 'expanded', delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
        'Select two rows': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 1, c2: 0 }]);
        },
        'Scope selection': (el: any) => {
          el.exportToCsv({ scope: 'selection', delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
      },
      events: ['war-export-warning'],
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F05': [
    'Native XLSX Export with Number and Date Formats',
    'The downloaded workbook opens in common spreadsheet applications. Value cells are numeric or date types, and their number formats match the grid display.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        xlsxOptions: { sheetName: 'Sales' },
      },
      actions: {
        'Export XLSX': (el: any) => {
          el.exportToXlsx({ delivery: 'return' }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
        'Percent format': (el: any) => {
          el.values = [
            {
              field: 'revenue',
              id: 'revenue',
              aggregate: 'sum',
              format: { style: 'percent', minimumFractionDigits: 1 },
            },
          ];
        },
        'Custom format map': (el: any) => {
          el.exportOptions = { formatMapping: { revenue: '#,##0.00 "USD"' } };
        },
      },
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F06': [
    'XLSX Outline Grouping that Preserves the Row Hierarchy',
    'In the exported workbook, the outline controls let users collapse rows level by level. The groups collapsed in the grid are collapsed in the file when preservation is on, and subtotal rows sit above or below their detail rows according to the setting.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 0,
        xlsxOptions: {
          outline: true,
          indentLabels: true,
          preserveCollapsedState: true,
        },
      },
      actions: {
        'Summary above': (el: any) => {
          el.xlsxOptions = {
            ...el.xlsxOptions,
            outlineSummaryPosition: 'above',
          };
        },
        'Summary below': (el: any) => {
          el.xlsxOptions = {
            ...el.xlsxOptions,
            outlineSummaryPosition: 'below',
          };
        },
        'Export expanded': (el: any) => {
          el.exportToXlsx({ scope: 'expanded', delivery: 'return' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
        'Outline off': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, outline: false };
        },
      },
      state: (el) =>
        JSON.stringify(el.xlsxOptions) +
        ' ' +
        String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F07': [
    'XLSX Multi-Level Merged Headers and Frozen Panes',
    'The workbook shows merged parent headers centered over their children. Panes freeze at the intersection of the last header row and the last row-label column.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        xlsxOptions: { mergeHeaders: true, freezeHeaders: true },
      },
      actions: {
        'No merged headers': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, mergeHeaders: false };
        },
        'Merged headers': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, mergeHeaders: true };
        },
        'No freeze panes': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, freezeHeaders: false };
        },
        Export: (el: any) => {
          el.exportToXlsx({ delivery: 'return' }).then(() => {
            (window as any).__merge =
              el.lastXlsx?.merges.join(', ') +
              ' / freeze ' +
              el.lastXlsx?.freeze;
          });
        },
      },
      state: (el) =>
        String((window as any).__merge ?? 'export to see the merges'),
    },
  ],
  'PIVO-A09-F08': [
    'XLSX Live Formulas for Subtotals and Totals',
    "In 'totalsOnly' mode, the Revenue subtotals become formulas and Distinct Count subtotals stay as values, each with a note. Editing a detail cell in the spreadsheet updates its totals.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: -1,
        xlsxOptions: { formulas: true },
      },
      actions: {
        'Export with formulas': (el: any) => {
          el.exportToXlsx({ delivery: 'return' }).then(() => {
            (window as any).__f = el.lastXlsx?.report.formulas + ' formulas';
          });
        },
        'Without cached values': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, cacheFormulaResults: false };
        },
        'Hook suppresses formulas': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, exportFormula: () => null };
        },
        'Hook off': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, exportFormula: undefined };
        },
      },
      state: (el) => String((window as any).__f ?? 'export to count formulas'),
    },
  ],
  'PIVO-A09-F09': [
    'XLSX Styling, Conditional Formats and Multi-Sheet Workbooks',
    "The workbook contains the 'Pivot' sheet, plus 'Data' and 'Configuration' sheets when those are enabled. Conditional formats are converted into native spreadsheet conditional formatting rules rather than static fills where possible.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        conditionalRules: [
          { id: 'scale', type: 'colorScale' },
          {
            id: 'icons',
            type: 'iconSet',
            bands: [{ operator: 'gt', value: 250, icon: 'up', label: 'High' }],
          },
        ],
        xlsxOptions: {
          exportConditionalFormats: true,
          includeConfigSheet: true,
          includeSourceData: true,
        },
      },
      actions: {
        'Export workbook': (el: any) => {
          el.exportToXlsx({ delivery: 'return' }).then(() => {
            (window as any).__r = JSON.stringify(el.lastXlsx?.report);
          });
        },
        'No config sheet': (el: any) => {
          el.xlsxOptions = { ...el.xlsxOptions, includeConfigSheet: false };
        },
        'Extra sheet': (el: any) => {
          el.xlsxOptions = {
            ...el.xlsxOptions,
            additionalSheets: [
              { name: 'Notes', rows: [['Exported from the pivot']] },
            ],
          };
        },
      },
      state: (el) =>
        String(
          (window as any).__r ?? 'export to see native and flattened rules',
        ),
    },
  ],
  'PIVO-A09-F10': [
    'JSON Export: Tree, Flat and State Snapshot',
    "The preview updates for each shape. After the user changes the pivot, clicking 'Restore snapshot' with a previously exported snapshot returns the pivot to its earlier layout.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        jsonOptions: { shape: 'flat', pretty: true },
      },
      actions: {
        Flat: (el: any) => {
          el.jsonOptions = { shape: 'flat', pretty: true };
        },
        Tree: (el: any) => {
          el.jsonOptions = { shape: 'tree', pretty: true };
        },
        Snapshot: (el: any) => {
          el.jsonOptions = { shape: 'state' };
        },
        'Export (no download)': (el: any) => {
          el.exportToJson({ download: false }).then((r: any) => {
            (window as any).__out = JSON.stringify(r.data).slice(0, 140);
          });
        },
        'Restore snapshot': (el: any) => {
          el.exportToJson({ download: false }).then((r: any) => {
            el.rows = ['category'];
            el.setPivotState(r.data);
          });
        },
      },
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F11': [
    'Client-Side PDF Export with Page Setup',
    'The preview regenerates when settings change. In fitWidth mode, all columns fit on the page width with scaled text, and the text is selectable.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        pdfOptions: {
          pageSize: 'a4',
          orientation: 'portrait',
          fitMode: 'fitWidth',
          minFontSize: 6,
        },
      },
      actions: {
        'Letter landscape': (el: any) => {
          el.pdfOptions = {
            ...el.pdfOptions,
            pageSize: 'letter',
            orientation: 'landscape',
          };
        },
        'A4 portrait': (el: any) => {
          el.pdfOptions = {
            ...el.pdfOptions,
            pageSize: 'a4',
            orientation: 'portrait',
          };
        },
        Courier: (el: any) => {
          el.pdfOptions = { ...el.pdfOptions, fontFamily: 'courier' };
        },
        Export: (el: any) => {
          el.exportToPdf({ delivery: 'return' }).then(() => {
            (window as any).__p =
              el.lastPdf?.pageWidth +
              'x' +
              el.lastPdf?.pageHeight +
              ', ' +
              el.lastPdf?.pages +
              ' pages, ' +
              el.lastPdf?.fontSize.toFixed(1) +
              'pt';
          });
        },
      },
      state: (el) =>
        String((window as any).__p ?? 'export to see the page setup'),
    },
  ],
  'PIVO-A09-F12': [
    'PDF Repeated Headers, Column Paging and Page Furniture',
    'Every page shows the header rows. Pages created by column overflow repeat the row label columns. Page numbers in the footer show the correct totals. With keepGroupsTogether enabled, a small group is not split across pages.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        pdfOptions: {
          repeatColumnHeaders: true,
          repeatRowLabels: true,
          header: '{title} - page {page} of {pages}',
          footer: 'Exported {date}',
          keepGroupsTogether: true,
          fontSize: 28,
        },
      },
      actions: {
        'Down then over': (el: any) => {
          el.pdfOptions = { ...el.pdfOptions, pageOrder: 'downThenOver' };
        },
        'Over then down': (el: any) => {
          el.pdfOptions = { ...el.pdfOptions, pageOrder: 'overThenDown' };
        },
        'Groups may split': (el: any) => {
          el.pdfOptions = { ...el.pdfOptions, keepGroupsTogether: false };
        },
        Export: (el: any) => {
          el.exportToPdf({ delivery: 'return' }).then(() => {
            (window as any).__p =
              el.lastPdf?.pages +
              ' pages, first: ' +
              el.lastPdf?.pagesText[0]?.[0];
          });
        },
      },
      state: (el) => String((window as any).__p ?? 'export to count the pages'),
    },
  ],
  'PIVO-A09-F13': [
    'Print Layout Mode with Repeated Headers',
    'The preview shows the de-virtualized layout with visual page boundaries. Confirming opens the browser print dialog, and the grid returns to its normal interactive mode afterwards.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 200,
        rowHeight: 28,
        printOptions: { pageBreakAtGroupLevel: 0, repeatHeaders: true },
      },
      actions: {
        Print: (el: any) => {
          el.print();
        },
        'Limit to 10 rows': (el: any) => {
          el.printOptions = { ...el.printOptions, maxRows: 10 };
        },
        'Preview first': (el: any) => {
          el.printOptions = { ...el.printOptions, showPreview: true };
          el.print();
        },
        'Confirm print': (el: any) => {
          el.confirmPrint();
        },
      },
      events: ['war-before-print', 'war-after-print', 'war-print-preview'],
      state: (el) =>
        el.rowVirtualization +
        ' virtualization, ' +
        JSON.stringify(el.printOptions),
    },
  ],
  'PIVO-A09-F14': [
    'Export Lifecycle Event Hooks',
    "The log shows the hook sequence. Masking replaces salary values with '***' in the file but not in the grid. When cancelling is enabled, no file is produced and the log records the cancellation.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Log hooks, export': (el: any) => {
          (window as any).__log = [];
          for (const n of [
            'before-export',
            'export-header',
            'export-row',
            'export-cell',
            'after-export',
          ])
            el.addEventListener('war-' + n, () => {
              const l = (window as any).__log;
              if (l[l.length - 1] !== n) l.push(n);
            });
          el.exportToCsv({ delivery: 'return' });
        },
        'Prefix every cell': (el: any) => {
          el.addEventListener('war-export-cell', (e: any) => {
            e.detail.value = 'X' + e.detail.value;
          });
          el.exportToCsv({ delivery: 'return' }).then((r: any) => {
            (window as any).__out = r.data.split('\n')[2];
          });
        },
        'Cancel the export': (el: any) => {
          el.addEventListener(
            'war-before-export',
            (e: any) => e.detail.cancel(),
            { once: true },
          );
          el.exportToCsv({ delivery: 'return' }).then((r: any) => {
            (window as any).__out = 'cancelled: ' + r.cancelled;
          });
        },
      },
      events: ['war-before-export', 'war-after-export', 'war-export-error'],
      state: (el) =>
        JSON.stringify((window as any).__log ?? []) +
        ' ' +
        String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F15': [
    'File Naming Templates and Blob Delivery Modes',
    "In 'blob' mode, nothing downloads. Instead, the result panel shows the Blob size, MIME type and the resolved file name, and offers a manual download link.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        exportTitle: 'Quarterly sales',
      },
      actions: {
        Template: (el: any) => {
          el.exportOptions = {
            fileNameTemplate: '{title}-{date}-{scope}',
            dateFormat: 'yyyyMMdd',
          };
        },
        'Export CSV': (el: any) => {
          el.exportAs('csv', { delivery: 'blob' }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
        'Export XLSX': (el: any) => {
          el.exportAs('xlsx', { delivery: 'blob' }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
        'Export PDF': (el: any) => {
          el.exportAs('pdf', { delivery: 'blob' }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
        'Data URL': (el: any) => {
          el.exportToJson({ delivery: 'dataUrl' }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
      },
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F16': [
    'Large Exports in a Web Worker with Progress and Cancel',
    'With the worker on, the animation stays smooth and the progress bar advances to 100%. Cancelling stops the export, and no file is produced. With the worker off, the main-thread path still reports progress between chunks.',
    {
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Export in chunks': (el: any) => {
          (window as any).__progress = [];
          const on = (e: any) =>
            (window as any).__progress.push(
              Math.round(e.detail.fraction * 100),
            );
          el.addEventListener('war-export-progress', on);
          el.exportToCsv({
            delivery: 'return',
            chunkSize: 2,
            useWorker: true,
          }).then(() => {
            el.removeEventListener('war-export-progress', on);
            (window as any).__out = 'done';
          });
        },
        'Export and abort': (el: any) => {
          const ctl = new AbortController();
          el.exportToCsv({
            delivery: 'return',
            chunkSize: 1,
            signal: ctl.signal,
          }).catch((e: any) => {
            (window as any).__out = e.name;
          });
          ctl.abort();
        },
      },
      events: ['war-export-progress', 'war-export-error'],
      state: (el) =>
        JSON.stringify(((window as any).__progress ?? []).slice(-6)) +
        ' ' +
        String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
  'PIVO-A09-F17': [
    'Chart Data API: Pivot View to Series',
    'The preview shows { categories: [...], series: [{ name, data: [...] }] }, and it updates immediately when the controls change.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Series on columns': (el: any) => {
          el.chartDataOptions = { seriesAxis: 'columns' };
        },
        'Series on rows': (el: any) => {
          el.chartDataOptions = { seriesAxis: 'rows' };
        },
        'With totals': (el: any) => {
          el.chartDataOptions = { includeTotals: true };
        },
        'Without totals': (el: any) => {
          el.chartDataOptions = {};
        },
      },
      state: (el) =>
        JSON.stringify({
          categories: el.getChartData().categories,
          series: el.getChartData().series.map((s: any) => s.name),
        }),
    },
  ],
  'PIVO-A09-F18': [
    'Live Binding to WarChart',
    'Filtering, expanding a group or swapping axes updates the chart within the debounce window. When the binding is unbound, the chart freezes in its last state.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'Bind a chart': (el: any) => {
          (window as any).__adapter = {
            supportedTypes: ['bar', 'line', 'pie'],
            log: [] as string[],
            create(d: any, t: string) {
              this.log.push('create ' + t);
            },
            update() {
              this.log.push('update');
            },
            setType(t: string) {
              this.log.push('type ' + t);
            },
            destroy() {
              this.log.push('destroy');
            },
            onPointSelect(h: any) {
              (this as any).pick = h;
            },
            highlight(p: any) {
              this.log.push('highlight ' + p.length);
            },
          };
          el.bindChart({ adapter: (window as any).__adapter, debounceMs: 30 });
        },
        'Expand North': (el: any) => {
          el.expandMember(['North'], 'rows');
        },
        'Collapse all': (el: any) => {
          el.collapseAll();
        },
        Unbind: (el: any) => {
          el.unbindChart();
        },
      },
      events: ['war-chart-data-change'],
      state: (el) =>
        JSON.stringify(((window as any).__adapter?.log ?? []).slice(-5)) +
        ' ' +
        JSON.stringify(el.getChartBindingStats()),
    },
  ],
  'PIVO-A09-F19': [
    'Synchronized Chart-Type Switching',
    'Selecting a type switches both charts. When the data has several series, the Pie option is disabled and a tooltip explains why. With auto suggest on, changing the pivot shape updates the selection, unless the user has chosen a type manually.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        showChartTypePicker: true,
        chartTypeOptions: { autoSuggest: true },
      },
      actions: {
        Bind: (el: any) => {
          (window as any).__adapter = {
            supportedTypes: ['bar', 'line', 'pie'],
            log: [] as string[],
            create(d: any, t: string) {
              this.log.push('create ' + t);
            },
            update() {
              this.log.push('update');
            },
            setType(t: string) {
              this.log.push('type ' + t);
            },
            destroy() {
              this.log.push('destroy');
            },
            onPointSelect(h: any) {
              (this as any).pick = h;
            },
            highlight(p: any) {
              this.log.push('highlight ' + p.length);
            },
          };
          el.bindChart({ adapter: (window as any).__adapter, debounceMs: 0 });
        },
        Line: (el: any) => {
          el.setChartType('line');
        },
        'Pie (needs one series)': (el: any) => {
          el.setChartType('pie');
        },
        'Reset to suggestion': (el: any) => {
          el.resetChartType();
        },
      },
      events: ['war-chart-type-change', 'war-chart-type-rejected'],
      state: (el) =>
        JSON.stringify(
          el
            .getChartTypeStatus()
            .map((s: any) => s.type + (s.allowed ? '' : ' (off)')),
        ) +
        ' ' +
        el.chartType,
    },
  ],
  'PIVO-A09-F20': [
    'Adapter Interface for Any Charting Library',
    'Switching adapters re-renders the same data in the other renderer without losing state. The call log shows create, then update, then destroy at the right moments.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Bind adapter one': (el: any) => {
          (window as any).__adapter = {
            supportedTypes: ['bar', 'line', 'pie'],
            log: [] as string[],
            create(d: any, t: string) {
              this.log.push('create ' + t);
            },
            update() {
              this.log.push('update');
            },
            setType(t: string) {
              this.log.push('type ' + t);
            },
            destroy() {
              this.log.push('destroy');
            },
            onPointSelect(h: any) {
              (this as any).pick = h;
            },
            highlight(p: any) {
              this.log.push('highlight ' + p.length);
            },
          };
          (window as any).__h = el.bindChart({
            adapter: (window as any).__adapter,
            debounceMs: 0,
          });
        },
        'Switch adapters': (el: any) => {
          (window as any).__h?.dispose();
          (window as any).__adapter2 = {
            supportedTypes: ['bar', 'line', 'pie'],
            log: [] as string[],
            create(d: any, t: string) {
              this.log.push('create ' + t);
            },
            update() {
              this.log.push('update');
            },
            setType(t: string) {
              this.log.push('type ' + t);
            },
            destroy() {
              this.log.push('destroy');
            },
            onPointSelect(h: any) {
              (this as any).pick = h;
            },
            highlight(p: any) {
              this.log.push('highlight ' + p.length);
            },
          };
          el.bindChart({ adapter: (window as any).__adapter2, debounceMs: 0 });
        },
        'Adapter that throws': (el: any) => {
          el.bindChart({
            adapter: {
              supportedTypes: ['bar'],
              create() {
                throw new Error('boom');
              },
              update() {},
              destroy() {},
            },
            debounceMs: 0,
          });
        },
      },
      events: ['war-chart-error'],
      state: (el) =>
        JSON.stringify(((window as any).__adapter?.log ?? []).slice(-3)) +
        ' | ' +
        JSON.stringify(((window as any).__adapter2?.log ?? []).slice(0, 2)),
    },
  ],
  'PIVO-A09-F21': [
    'Bidirectional Chart and Pivot Interaction',
    'Clicking a bar selects its pivot cell, or expands its group in drill mode. Selecting a range of pivot cells highlights the matching bars, and clearing the selection removes the highlights.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 0,
        selection: { mode: 'cell' },
      },
      actions: {
        'Bind (select on click)': (el: any) => {
          (window as any).__adapter = {
            supportedTypes: ['bar', 'line', 'pie'],
            log: [] as string[],
            create(d: any, t: string) {
              this.log.push('create ' + t);
            },
            update() {
              this.log.push('update');
            },
            setType(t: string) {
              this.log.push('type ' + t);
            },
            destroy() {
              this.log.push('destroy');
            },
            onPointSelect(h: any) {
              (this as any).pick = h;
            },
            highlight(p: any) {
              this.log.push('highlight ' + p.length);
            },
          };
          el.bindChart({
            adapter: (window as any).__adapter,
            debounceMs: 0,
            syncSelection: true,
            pointClickAction: 'select',
          });
        },
        'Bind (drill on click)': (el: any) => {
          (window as any).__adapter = {
            supportedTypes: ['bar', 'line', 'pie'],
            log: [] as string[],
            create(d: any, t: string) {
              this.log.push('create ' + t);
            },
            update() {
              this.log.push('update');
            },
            setType(t: string) {
              this.log.push('type ' + t);
            },
            destroy() {
              this.log.push('destroy');
            },
            onPointSelect(h: any) {
              (this as any).pick = h;
            },
            highlight(p: any) {
              this.log.push('highlight ' + p.length);
            },
          };
          el.bindChart({
            adapter: (window as any).__adapter,
            debounceMs: 0,
            pointClickAction: 'drill',
          });
        },
        'Click the first point': (el: any) => {
          (window as any).__adapter?.pick?.(
            el.getChartData().series[0].points[0],
          );
        },
        'Select two rows': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 1, c2: 0 }]);
        },
      },
      events: ['war-chart-point-select', 'war-chart-drill'],
      state: (el) =>
        JSON.stringify(((window as any).__adapter?.log ?? []).slice(-3)) +
        ' / ' +
        el.getChartData().categories.length +
        ' categories',
    },
  ],
  'PIVO-A09-F22': [
    'Chart Embedding, Locale and Accessible Output in Exports',
    'The PDF contains the chart in the chosen position, with numbers formatted for the locale and an RTL layout when that direction applies. The tagged PDF exposes a table structure with headers. XLSX output contains a native chart or an image, depending on the setting.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        pdfOptions: {
          tagged: true,
          chartAltText: 'Revenue by region and category',
        },
      },
      actions: {
        'Tagged PDF': (el: any) => {
          el.exportToPdf({ delivery: 'return', locale: 'de-DE' }).then(
            (r: any) => {
              (window as any).__out =
                r.fileName +
                ' (' +
                r.mimeType.split(';')[0] +
                ', ' +
                r.rows +
                ' rows)';
            },
          );
        },
        'Right-to-left XLSX': (el: any) => {
          el.exportToXlsx({ delivery: 'return', rtl: true }).then((r: any) => {
            (window as any).__out =
              r.fileName +
              ' (' +
              r.mimeType.split(';')[0] +
              ', ' +
              r.rows +
              ' rows)';
          });
        },
        'Auto alt text': (el: any) => {
          el.pdfOptions = { tagged: true };
        },
      },
      state: (el) => String((window as any).__out ?? 'nothing exported yet'),
    },
  ],
};
