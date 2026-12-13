import { html } from 'lit';
import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeEditColumns,
  treeOrgColumns,
  treePathData,
} from './tree-grid-kit.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeOrgColumns,
  treePathData,
  treeEditColumns,
  html,
];

export const treeSpecsA10: Record<string, TreeSpec> = {
  'TREE-A10-F01': [
    'Basic CSV Export',
    "Clicking Export downloads '<fileName>.csv'. It contains one header line plus one line per data row in depth-first display order, including rows that are collapsed. The preview panel shows the same text that is downloaded.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
        selectionMode: 'multiple',
      },
      actions: {
        'Export CSV (preview)': (el) => {
          el.exportCsv({ download: false }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Without header': (el) => {
          el.exportCsv({ download: false, includeHeader: false }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        Download: (el) => {
          el.exportCsv({ fileName: 'tree' });
        },
      },
      events: ['war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F02': [
    'CSV Format Options',
    'The preview updates immediately when any option changes. Fields containing the active delimiter, the quote character or a newline are quoted. The BOM marker appears at the start when it is enabled.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        Semicolon: (el) => {
          el.exportCsv({ download: false, csv: { delimiter: ';' } }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Tab + CRLF': (el) => {
          el.exportCsv({
            download: false,
            csv: { delimiter: '\t', lineEnding: 'crlf' },
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        BOM: (el) => {
          el.exportCsv({ download: false, csv: { includeBom: true } }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Quote all': (el) => {
          el.exportCsv({ download: false, csv: { quoteAll: true } }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Bad delimiter': (el) => {
          el.exportCsv({ download: false, csv: { delimiter: ';;' } }).catch(
            (e) => {
              el.dataset.out = e.code;
            },
          );
        },
      },
      events: ['war-export-error'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F03': [
    'Export Scope: All, Visible or Selected Rows',
    "The badge updates whenever the scope changes. 'filtered' ignores expansion but respects filters. 'visible' respects both filters and collapse state. 'selected' exports the selected rows, plus their ancestors and/or descendants when those toggles are on, with no duplicates and in tree order.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
        selectionMode: 'multiple',
        defaultExpandDepth: 0,
      },
      actions: {
        'Scope: all': (el) => {
          el.exportCsv({ download: false, scope: 'all' }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Scope: visible': (el) => {
          el.exportCsv({ download: false, scope: 'visible' }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Select a row': (el) => {
          el.setSelection([el.getRootNodes()[0].children[0].id]);
        },
        'Scope: selected + ancestors': (el) => {
          el.exportCsv({
            download: false,
            scope: 'selected',
            includeAncestorsOfSelected: true,
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Scope: selected': (el) => {
          el.exportCsv({ download: false, scope: 'selected' }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
      },
      events: ['war-export-error'],
      state: (el) =>
        JSON.stringify({
          rows: el.getExportRows('visible').length,
          all: el.getExportRows('all').length,
          out: (el.dataset.out || '').slice(0, 200),
        }),
    },
  ],
  'TREE-A10-F04': [
    'Hierarchy Representation in Flat Exports',
    "'indent' prefixes the tree column value with indentString repeated once per level. 'level' adds a Level column (0-based). 'parentId' adds ID and Parent ID columns. 'path' replaces the tree column value with the full ancestor path. 'none' exports the values with no hierarchy information.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        Indent: (el) => {
          el.exportCsv({ download: false, hierarchyMode: 'indent' }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        Level: (el) => {
          el.exportCsv({ download: false, hierarchyMode: 'level' }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Parent id': (el) => {
          el.exportCsv({ download: false, hierarchyMode: 'parentId' }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        Path: (el) => {
          el.exportCsv({ download: false, hierarchyMode: 'path' }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Level + parent id': (el) => {
          el.exportCsv({
            download: false,
            hierarchyMode: ['level', 'parentId'],
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
      },
      events: ['war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F05': [
    'Column Selection, Order and Value Formatting',
    'The Actions column never appears because it is marked exportable:false. Raw mode exports the Amount value as 1234.5, while formatted mode exports the display string. Reordering in the picker changes the column order of the output.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name', exportHeader: 'Label' },
          { field: 'id', header: 'Id', format: (v) => 'ID ' + v },
          { field: 'secret', exportable: false },
        ],
      },
      actions: {
        Default: (el) => {
          el.exportCsv({ download: false }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Reverse order': (el) => {
          el.exportCsv({ download: false, columns: ['id', 'name'] }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Include hidden': (el) => {
          el.exportCsv({ download: false, includeHiddenColumns: true }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Formatted values': (el) => {
          el.exportCsv({ download: false, valueMode: 'formatted' }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Hide Id column': (el) => {
          el.setColumnVisible('id', false);
        },
      },
      events: ['war-export-error'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F06': [
    'Formula Injection Protection',
    'When sanitization is on, risky text values get the prefix and are highlighted in the preview. Real negative numbers in typed numeric columns are left unchanged. Turning the toggle off shows a visible warning banner.',
    {
      data: [
        { id: 'x1', name: '=HYPERLINK("http://example.invalid")' },
        { id: 'x2', name: '+1+1' },
        { id: 'x3', name: 'plain' },
      ],
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Protection on': (el) => {
          el.exportCsv({ download: false, sanitizeFormulas: true }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Protection off': (el) => {
          el.exportCsv({ download: false, sanitizeFormulas: false }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'Exempt column': (el) => {
          el.exportCsv({
            download: false,
            sanitizeExemptColumns: ['name'],
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Custom prefix': (el) => {
          el.exportCsv({ download: false, sanitizePrefix: '_' }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
      },
      events: ['war-value-sanitized'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F07': [
    'JSON Export: Nested or Flat',
    'Nested mode outputs root objects that contain children arrays. Flat mode outputs one object per row with id and parentId. Numbers and booleans stay typed, and dates are written as ISO 8601 strings.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        Nested: (el) => {
          el.exportJson({
            download: false,
            jsonShape: 'nested',
            jsonIndent: 0,
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        Flat: (el) => {
          el.exportJson({
            download: false,
            jsonShape: 'flat',
            jsonIndent: 0,
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'With row meta': (el) => {
          el.exportJson({
            download: false,
            includeRowMeta: true,
            jsonIndent: 0,
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Keep empty children': (el) => {
          el.exportJson({
            download: false,
            keepEmptyChildren: true,
            jsonIndent: 0,
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Visible scope': (el) => {
          el.exportJson({
            download: false,
            scope: 'visible',
            jsonIndent: 0,
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
      },
      events: ['war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F08': [
    'Excel (XLSX) Export',
    'The downloaded .xlsx opens in common spreadsheet applications. Amounts are numeric cells, dates are real date cells, and booleans are boolean cells. In formatted mode the cells hold text.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Export workbook': (el) => {
          el.exportExcel({ download: false, sheetName: 'Tree' }).then((b) => {
            el.dataset.out = b.type + ' ' + b.size + ' bytes';
          });
        },
        'Long sheet name': (el) => {
          el.exportExcel({
            download: false,
            sheetName: 'A sheet name that is far too long to fit',
          }).then(() => {
            el.dataset.out = el.io.lastWarnings.join('; ');
          });
        },
        Download: (el) => {
          el.exportExcel({ fileName: 'tree' });
        },
      },
      events: ['war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F09': [
    'Excel Outline Levels and Grouping',
    "With outline on, each row's outline level equals its tree depth. When mirroring is on, rows under collapsed grid nodes are hidden in Excel, and the parent row is marked collapsed.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Outline on': (el) => {
          el.exportExcel({ download: false, excelOutline: true }).then((b) => {
            el.dataset.out = 'outline ' + b.size;
          });
        },
        'Mirror collapse': (el) => {
          el.exportExcel({
            download: false,
            excelOutline: true,
            excelOutlineMirrorCollapse: true,
          }).then((b) => {
            el.dataset.out = 'mirrored ' + b.size;
          });
        },
        'Summary above': (el) => {
          el.exportExcel({
            download: false,
            excelOutline: true,
            excelSummaryPosition: 'above',
          }).then((b) => {
            el.dataset.out = 'above ' + b.size;
          });
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
        'Expand all': (el) => {
          el.expandAll();
        },
      },
      events: ['war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F10': [
    'Excel Styling, Number Formats and Layout',
    'The workbook shows the configured formats as real number formats (the values stay numeric). The tree column is indented using cell alignment indent rather than spaces, and the header row stays frozen while scrolling.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id', excelNumberFormat: 'bad<<code' },
        ],
      },
      actions: {
        'Styled workbook': (el) => {
          el.exportExcel({
            download: false,
            excelFreezeHeader: true,
            excelAutoWidth: true,
            excelIndentTreeColumn: true,
            excelHeaderStyle: { bold: true },
          }).then((b) => {
            el.dataset.out = 'styled ' + b.size;
          });
        },
        'Row style': (el) => {
          el.exportExcel({
            download: false,
            excelRowStyle: (row, level) =>
              level === 0 ? { bold: true } : undefined,
          }).then((b) => {
            el.dataset.out = 'rows ' + b.size;
          });
        },
        'Bad number format': (el) => {
          el.exportExcel({ download: false }).then(() => {
            el.dataset.out = el.io.lastWarnings.join('; ');
          });
        },
      },
      events: ['war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F11': [
    'Aggregates and Summary Rows in Exports',
    'In values mode, parent rows carry their computed aggregates in all formats. In formulas mode (Excel only), parent cells hold SUBTOTAL formulas over their descendant range. CSV and JSON fall back to values.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          {
            field: 'id',
            header: 'Length',
            valueGetter: (r) => r.id.length,
            aggregate: 'sum',
          },
        ],
      },
      actions: {
        Values: (el) => {
          el.exportCsv({
            download: false,
            exportAggregates: 'values',
            exportGrandTotal: 'Total',
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Summary rows below (CSV)': (el) => {
          el.exportCsv({
            download: false,
            exportAggregates: 'values',
            aggregateRowPosition: 'below',
            exportGrandTotal: 'Total',
          }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
        'Formulas (Excel)': (el) => {
          el.exportExcel({
            download: false,
            exportAggregates: 'formulas',
            exportGrandTotal: true,
          }).then((b) => {
            el.dataset.out = 'formulas ' + b.size;
          });
        },
        'Formulas in CSV': (el) => {
          el.exportCsv({ download: false, exportAggregates: 'formulas' }).then(
            (r) => {
              el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
            },
          );
        },
        'No aggregates': (el) => {
          el.exportCsv({ download: false }).then((r) => {
            el.dataset.out = typeof r === 'string' ? r : r.size + ' bytes';
          });
        },
      },
      events: ['war-export-complete'],
      state: (el) =>
        JSON.stringify({
          out: (el.dataset.out || '').slice(0, 300),
          warnings: el.io.lastWarnings,
        }),
    },
  ],
  'TREE-A10-F12': [
    'Programmatic Export API and Lifecycle Hooks',
    "The event log shows the before, complete and error events with their payloads. In Blob mode the demo shows the Blob size and type and does not download. When cancel is toggled on, the export stops and a 'cancelled' result is logged.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Export CSV': (el) => {
          el.export('csv', { download: false }).then((r) => {
            el.dataset.out = r.fileName + ' ' + r.blob.type;
          });
        },
        'Cancel in before-export': (el) => {
          el.addEventListener('war-before-export', (e) => e.preventDefault(), {
            once: true,
          });
          el.export('csv', { download: false }).catch((e) => {
            el.dataset.out = e.code;
          });
        },
        'Process cells': (el) => {
          el.export('csv', {
            download: false,
            processCellCallback: (c) => String(c.value).toUpperCase(),
            prependContent: '# exported',
          }).then((r) => {
            el.dataset.out = r.text.slice(0, 200);
          });
        },
        'Async callback': (el) => {
          el.export('csv', {
            download: false,
            processCellCallback: async () => 'x',
          }).catch((e) => {
            el.dataset.out = e.code;
          });
        },
      },
      events: ['war-before-export', 'war-export-complete', 'war-export-error'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F13': [
    'Print-Friendly Layout',
    'Preview mode shows the full non-virtualized table with expand icons replaced by indentation, buttons hidden and a header that repeats on printed pages. Printing restores the original grid state afterwards.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Preview print document': (el) => {
          el.print({ preview: true, className: 'demo' }).then((r) => {
            el.dataset.out = r.rowCount + ' rows, ' + r.html.length + ' chars';
          });
        },
        'Visible only': (el) => {
          el.print({ preview: true, expandAll: false }).then((r) => {
            el.dataset.out = r.rowCount + ' rows';
          });
        },
        'Hide Id column': (el) => {
          el.print({ preview: true, hideColumns: ['id'] }).then((r) => {
            el.dataset.out = r.html.includes('>Id<') ? 'id shown' : 'id hidden';
          });
        },
        Print: (el) => {
          el.print();
        },
      },
      events: ['war-before-print', 'war-after-print'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F14': [
    'Print Options: Orientation, Fit and Page Header/Footer',
    'The preview reflects the orientation and scaling. Fit to width shrinks fonts and column widths proportionally down to a minimum legible size. Footers show the date and page numbers where the browser supports them, with the fallback documented.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: Array.from({ length: 14 }, (_, i) => ({
          field: i === 0 ? 'name' : 'id',
          id: 'c' + i,
          header: 'Col ' + i,
          width: 160,
        })),
      },
      actions: {
        'Landscape A3': (el) => {
          el.print({
            preview: true,
            orientation: 'landscape',
            paperSize: 'A3',
          }).then((r) => {
            el.dataset.out = (/size:[^;]*/.exec(r.html) || [''])[0];
          });
        },
        'Title and footer': (el) => {
          el.print({
            preview: true,
            title: 'Report',
            footerTemplate: 'Page {page} of {pages}',
            repeatTitle: true,
          }).then((r) => {
            el.dataset.out = r.html.includes('Report')
              ? 'title set'
              : 'no title';
          });
        },
        'Fit wide table': (el) => {
          el.print({ preview: true, fitToWidth: true }).then((r) => {
            el.dataset.out = r.fontPt + 'pt in ' + r.chunks + ' page group(s)';
          });
        },
      },
      events: ['war-before-print'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F15': [
    'PDF Export via Optional Adapter',
    "When the adapter is registered, a paginated PDF downloads with repeated headers and indented tree labels. Without the adapter, exportPdf rejects with an error of code 'adapter-missing' and the demo shows installation guidance.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Export without adapter': (el) => {
          el.exportPdf({ download: false }).catch((e) => {
            el.dataset.out = e.code;
          });
        },
        'Register adapter': (el) => {
          el.registerExportAdapter('pdf', {
            render: (model) =>
              new Blob([model.rows.length + ' rows'], {
                type: 'application/pdf',
              }),
          });
        },
        'Export PDF': (el) => {
          el.exportPdf({ download: false, pdfOrientation: 'landscape' })
            .then((b) => {
              el.dataset.out = 'pdf ' + b.size + ' bytes';
            })
            .catch((e) => {
              el.dataset.out = e.code;
            });
        },
      },
      events: ['war-export-error', 'war-export-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F16': [
    'JSON Import into the Hierarchy',
    'A valid import updates the grid. In merge mode, existing IDs keep their expansion state and new nodes are highlighted briefly. Undo restores the previous data.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Import nested': (el) => {
          el.importJson([
            {
              id: 'p',
              name: 'Project',
              children: [{ id: 'p1', name: 'Task' }],
            },
          ]).then((r) => {
            el.dataset.out = JSON.stringify([r.shape, r.inserted]);
          });
        },
        'Merge flat': (el) => {
          el.importJson(
            [
              { id: 'p1', parentId: 'p', name: 'Renamed' },
              { id: 'p2', parentId: 'p', name: 'Added' },
            ],
            { mode: 'merge', shape: 'flat' },
          ).then((r) => {
            el.dataset.out = JSON.stringify([r.updated, r.inserted]);
          });
        },
        'Malformed JSON': (el) => {
          el.importJson('{ nope').catch((e) => {
            el.dataset.out = e.code + ' @' + e.line + ':' + e.column;
          });
        },
      },
      events: ['war-import-complete'],
      state: (el) =>
        JSON.stringify({
          out: el.dataset.out,
          roots: el.getRootNodes().length,
        }),
    },
  ],
  'TREE-A10-F17': [
    'CSV Import into the Hierarchy',
    'The preview shows the parsed tree and its row count before anything is committed. Commit applies the import with the chosen mode (replace or merge from F16). In path mode, intermediate nodes that are missing are created automatically.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Level mode': (el) => {
          el.importCsv('Level,Name\n0,Project\n1,Task\n1,Other', {
            hierarchyMode: 'level',
          }).then((r) => {
            el.dataset.out = JSON.stringify([r.hierarchyMode, r.inserted]);
          });
        },
        'Path mode': (el) => {
          el.importCsv('Path\nA / B / C\nA / B / D', {
            hierarchyMode: 'path',
          }).then((r) => {
            el.dataset.out = JSON.stringify([r.hierarchyMode, r.inserted]);
          });
        },
        'Preview semicolon': (el) => {
          el.importPreview('ID;Parent ID;Name\n1;;Root\n2;1;Kid').then((r) => {
            el.dataset.out = r.delimiter + ' ' + r.rows.length;
          });
        },
      },
      events: ['war-import-complete'],
      state: (el) =>
        JSON.stringify({
          out: el.dataset.out,
          roots: el.getRootNodes().length,
        }),
    },
  ],
  'TREE-A10-F18': [
    'Import Validation, Type Coercion and Error Report',
    'Strict mode rejects the import and shows the report. skipInvalid imports the valid rows only. flag imports every row and marks the invalid cells with an error indicator and tooltip.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          {
            field: 'name',
            header: 'Name',
            validator: (v) => (v === 'bad' ? 'bad name' : true),
          },
          { field: 'qty', header: 'Qty', type: 'number' },
        ],
      },
      actions: {
        'Flag invalid': (el) => {
          el.importCsv('Level,Name,Qty\n0,ok,1.234,5\n0,bad,x', {
            hierarchyMode: 'level',
            validation: 'flag',
            locale: 'de-DE',
          }).then((r) => {
            el.dataset.out = r.issues.length + ' issues';
          });
        },
        'Skip invalid': (el) => {
          el.importCsv('Level,Name,Qty\n0,ok,1\n0,bad,x', {
            hierarchyMode: 'level',
            validation: 'skipInvalid',
          }).then((r) => {
            el.dataset.out = r.skipped + ' skipped';
          });
        },
        Strict: (el) => {
          el.importCsv('Level,Name,Qty\n0,ok,1\n0,bad,x', {
            hierarchyMode: 'level',
            validation: 'strict',
          }).then((r) => {
            el.dataset.out = r.aborted ? 'aborted' : 'ok';
          });
        },
        'Report as CSV': (el) => {
          el.dataset.out = el.exportImportReportCsv();
        },
      },
      events: ['war-import-validate', 'war-import-complete'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
  'TREE-A10-F19': [
    'State Serialization: Columns, Sort and Filters',
    'Saving captures the selected parts in the JSON viewer. After a reset, Restore reapplies only the chosen parts. Editing the JSON by hand and restoring applies valid changes and reports invalid fields.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
        selectionMode: 'multiple',
      },
      actions: {
        'Sort by name': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'desc' }]);
        },
        Capture: (el) => {
          window.__st = el.getState();
          el.dataset.out = el.encodeState(window.__st).length + ' url chars';
        },
        'Reset sort': (el) => {
          el.setSortModel([]);
        },
        Restore: (el) => {
          if (window.__st) el.setState(window.__st);
        },
        'Restore columns only': (el) => {
          if (window.__st) el.setState(window.__st, { parts: ['columns'] });
        },
      },
      events: ['war-state-change'],
      state: (el) =>
        JSON.stringify({ sort: el.getSortModel(), out: el.dataset.out }),
    },
  ],
  'TREE-A10-F20': [
    'Expansion State Serialization and Persistence',
    'With persistence on, expanding nodes updates the payload after the debounce delay. Simulate reload rebuilds the grid and re-expands the saved nodes, fetching lazy children on demand. Shuffling the data does not lose the expansion.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
        defaultExpandDepth: 0,
        expansionStateMode: 'auto',
      },
      actions: {
        'Expand first root': (el) => {
          el.setNodeExpanded(el.getRootNodes()[0].id, true);
        },
        'Expand all': (el) => {
          el.expandAll();
        },
        'Mode: expanded': (el) => {
          el.expansionStateMode = 'expanded';
        },
        'Mode: exceptions': (el) => {
          el.expansionStateMode = 'collapsed-exceptions';
        },
        'Save to memory': (el) => {
          window.__mem = window.__mem || {};
          el.persistState = {
            storage: {
              getItem: (k) => window.__mem[k] || null,
              setItem: (k, v) => {
                window.__mem[k] = v;
              },
            },
            key: 'demo',
            parts: ['expansion'],
            debounceMs: 50,
          };
        },
      },
      events: ['war-state-change'],
      state: (el) =>
        JSON.stringify(el.getState(['expansion']).expansion).slice(0, 300),
    },
  ],
  'TREE-A10-F21': [
    'Large Dataset Export in a Web Worker with Progress and Cancel',
    'With the worker on, the FPS meter stays near the baseline while the progress bar advances. Cancel stops the work within one chunk and frees memory. With the worker off, the main-thread chunking still yields between chunks so the page stays interactive.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'id', header: 'Id' },
        ],
      },
      actions: {
        'Export with progress': (el) => {
          el.addEventListener('war-export-progress', (e) => {
            el.dataset.out = e.detail.processed + '/' + e.detail.total;
          });
          el.export('csv', { download: false, chunkSize: 100 });
        },
        Cancel: (el) => {
          const j = el.export('csv', { download: false, chunkSize: 10 });
          j.cancel();
          j.catch((e) => {
            el.dataset.out = e.code;
          });
        },
        'Worker mode (JSON)': (el) => {
          el.export('json', { download: false, exportInWorker: true }).then(
            (r) => {
              el.dataset.out = r.workerUsed
                ? 'json: worker'
                : 'json: main thread (fallback)';
            },
          );
        },
        'Worker mode (Excel)': (el) => {
          el.export('xlsx', { download: false, exportInWorker: true }).then(
            (r) => {
              el.dataset.out = r.workerUsed
                ? 'xlsx: worker'
                : 'xlsx: main thread (fallback)';
            },
          );
        },
        'Worker mode': (el) => {
          el.export('csv', { download: false, exportInWorker: true }).then(
            (r) => {
              el.dataset.out = r.workerUsed
                ? 'worker'
                : 'main thread (fallback)';
            },
          );
        },
      },
      events: ['war-export-progress'],
      state: (el) => (el.dataset.out || '').slice(0, 400),
    },
  ],
};
