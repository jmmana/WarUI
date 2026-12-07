import {
  createGrid,
  listXlsxSheets,
  parseXlsxImport,
  type ImportCell,
  type XlsxImportTable,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const bytes = new Uint8Array(await file.arrayBuffer());
const sheets = listXlsxSheets(bytes); // workbook order, hidden ones marked
const table = parseXlsxImport(bytes, { sheet: 'Q2', headerRow: 3, readFormulas: 'cachedValue' });
// or through mapping and validation: validateImport(columns, { file: bytes, fileName: file.name, sheet: 'Q2', headerRow: 3 })`;

function show(value: ImportCell): string {
  if (value === null) return '';
  if (value instanceof Date) {
    const [day, time = ''] = value.toISOString().split('T');
    const clock = time.slice(0, 5);
    return `${day}${clock === '00:00' ? '' : ` ${clock}`} (Date)`;
  }
  return typeof value === 'number' ? `${value} (number)` : String(value);
}

export default {
  featureId: 'GRID-A20-F21',
  title: 'Import an XLSX workbook',
  description:
    'Pick a sheet, the header row and a range; dates arrive as Date values and formulas as their cached values.',
  expectedBehavior:
    'The sample lists Cover, Q1, Q2 and the hidden Lookup sheet. Q2 with headers on row 3 previews four rows with Date order dates and cached tax totals.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'parseXlsxImport',
      type: '(bytes, options) => XlsxImportTable',
    },
    {
      kind: 'Method',
      name: 'listXlsxSheets',
      type: '(bytes) => XlsxSheetInfo[]',
    },
    { kind: 'Property', name: 'importOptions.sheet', type: 'string | number' },
    { kind: 'Property', name: 'importOptions.headerRow', type: 'number' },
    { kind: 'Property', name: 'importOptions.range', type: 'string' },
    {
      kind: 'Property',
      name: 'importOptions.readFormulas',
      type: "'cachedValue' | 'formulaText'",
    },
    { kind: 'Property', name: 'importOptions.fillMerged', type: 'boolean' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let bytes: Uint8Array | undefined;
    let fileName = '';
    let chosenSheet = 'Q2';
    let headerRow = 3;
    let range = '';
    let formulas: 'cachedValue' | 'formulaText' = 'cachedValue';
    let fillMerged = false;

    type SheetRow = Record<string, ImportCell | string>;
    const createSheetGrid = (
      headers: readonly string[],
      rows: readonly (readonly ImportCell[])[],
    ) =>
      createGrid<SheetRow>({
        batching: 'sync',
        getRowId: (row) => String(row.key),
        rows: rows.map((values, index) => ({
          key: String(index),
          ...Object.fromEntries(values.map((value, i) => [`c${i}`, value])),
        })),
        columns: headers.map((header, i) => ({
          id: `c${i}`,
          field: `c${i}`,
          header,
          width: 170,
          valueFormatter: (value: unknown) => show(value as ImportCell),
        })),
      });
    let grid = createSheetGrid([], []);
    const demo = mountGridDemo<SheetRow>(target, {
      grid,
      label: 'Workbook preview',
      rowId: (row) => String(row.key),
      emptyText: 'No rows to preview.',
    });
    const swap = (next: typeof grid) => {
      demo.setGrid(next);
      grid.dispose();
      grid = next;
    };

    const fileLabel = doc.createElement('label');
    fileLabel.textContent = 'Workbook file (.xlsx) ';
    const file = doc.createElement('input');
    file.type = 'file';
    file.accept =
      '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    fileLabel.append(file);
    demo.box('Source').append(fileLabel);
    const status = demo.output('Workbook status', '', 'Result');
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    demo.box('Result').append(error);

    const fail = (cause: unknown) => {
      status.value = '';
      error.textContent =
        cause instanceof Error ? cause.message : 'Import failed.';
    };
    const preview = () => {
      error.textContent = '';
      if (!bytes) return;
      let result: XlsxImportTable;
      try {
        result = parseXlsxImport(bytes, {
          sheet: chosenSheet,
          headerRow,
          ...(range.trim() && { range: range.trim() }),
          readFormulas: formulas,
          fillMerged,
        });
      } catch (cause) {
        swap(createSheetGrid([], []));
        fail(cause);
        return;
      }
      swap(createSheetGrid(result.headers, result.rows.slice(0, 50)));
      status.value = `${fileName}: ${result.rows.length} rows from ${result.sheet.name}${result.sheet.hidden ? ' (hidden)' : ''}, rows ${result.sourceLines[0] ?? '-'} to ${result.sourceLines.at(-1) ?? '-'}, ${result.dateSystem} date system.`;
    };

    const sheetSelect = demo.select('Sheet', [], (value) => {
      chosenSheet = value;
      preview();
    });
    const load = (name: string, data: Uint8Array) => {
      bytes = data;
      fileName = name;
      sheetSelect.replaceChildren();
      try {
        const sheets = listXlsxSheets(data);
        for (const sheet of sheets) {
          const option = doc.createElement('option');
          option.value = sheet.name;
          option.textContent = sheet.hidden
            ? `${sheet.name} (hidden)`
            : sheet.name;
          sheetSelect.append(option);
        }
        if (!sheets.some(({ name: sheetName }) => sheetName === chosenSheet))
          chosenSheet =
            sheets.find(({ hidden }) => !hidden)?.name ?? sheets[0]?.name ?? '';
        sheetSelect.value = chosenSheet;
      } catch (cause) {
        bytes = undefined;
        swap(createSheetGrid([], []));
        fail(cause);
        return;
      }
      preview();
    };

    const loadSample = async () => {
      const base = import.meta.env.BASE_URL.replace(/\/$/u, '');
      const response = await fetch(`${base}/samples/grid-a20-f21-sales.xlsx`);
      if (!response.ok)
        throw new Error(`Sample download failed (${response.status}).`);
      return new Uint8Array(await response.arrayBuffer());
    };
    const useSample = () => {
      loadSample()
        .then((data) => {
          load('grid-a20-f21-sales.xlsx', data);
        })
        .catch((cause: unknown) => {
          fail(cause);
        });
    };

    demo.button('Use the sample workbook', useSample);
    demo.input(
      'Header row',
      { type: 'number', value: '3', min: '0', max: '1048576' },
      (value) => {
        headerRow = Number(value);
        preview();
      },
    );
    demo.input('Range (optional, e.g. A3:E7)', {}, (value) => {
      range = value;
      preview();
    });
    demo.select(
      'Formula read mode',
      [
        ['cachedValue', 'Cached value'],
        ['formulaText', 'Formula text'],
      ],
      (value) => {
        formulas = value === 'formulaText' ? 'formulaText' : 'cachedValue';
        preview();
      },
    );
    demo.toggle('Fill merged cells', fillMerged, (on) => {
      fillMerged = on;
      preview();
    });
    file.addEventListener('change', () => {
      const picked = file.files?.[0];
      if (!picked) return;
      void picked.arrayBuffer().then((buffer) => {
        load(picked.name, new Uint8Array(buffer));
      });
    });

    useSample();
  },
} satisfies Example;
