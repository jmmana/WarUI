import {
  listXlsxSheets,
  parseXlsxImport,
  type ImportCell,
  type XlsxImportTable,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const bytes = new Uint8Array(await file.arrayBuffer());
const sheets = listXlsxSheets(bytes); // workbook order, hidden ones marked
const table = parseXlsxImport(bytes, { sheet: 'Q2', headerRow: 3, readFormulas: 'cachedValue' });
// or through mapping and validation: validateImport(columns, { file: bytes, fileName: file.name, sheet: 'Q2', headerRow: 3 })`;

// Kept across re-renders so changing another control keeps the chosen sheet.
let chosenSheet = 'Q2';
let uploaded: { name: string; bytes: Uint8Array } | undefined;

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
  controls: [
    { name: 'headerRow', label: 'Header row', type: 'number', default: 3, min: 0, max: 1_048_576 },
    { name: 'range', label: 'Range (optional, e.g. A3:E7)', type: 'text', default: '' },
    {
      name: 'formulas',
      label: 'Formula read mode',
      type: 'select',
      default: 'cachedValue',
      options: [
        { label: 'Cached value', value: 'cachedValue' },
        { label: 'Formula text', value: 'formulaText' },
      ],
    },
    { name: 'fillMerged', label: 'Fill merged cells', type: 'checkbox', default: false },
  ],
  api: [
    { kind: 'Method', name: 'parseXlsxImport', type: '(bytes, options) => XlsxImportTable' },
    { kind: 'Method', name: 'listXlsxSheets', type: '(bytes) => XlsxSheetInfo[]' },
    { kind: 'Property', name: 'importOptions.sheet', type: 'string | number' },
    { kind: 'Property', name: 'importOptions.headerRow', type: 'number' },
    { kind: 'Property', name: 'importOptions.range', type: 'string' },
    { kind: 'Property', name: 'importOptions.readFormulas', type: "'cachedValue' | 'formulaText'" },
    { kind: 'Property', name: 'importOptions.fillMerged', type: 'boolean' },
  ],
  sources: { html: source, react: source, angular: source, vue: source, blazor: source },
  render(target, values) {
    const doc = target.ownerDocument;
    let disposed = false;
    const fileLabel = doc.createElement('label');
    fileLabel.textContent = 'Workbook file (.xlsx) ';
    const file = doc.createElement('input');
    file.type = 'file';
    file.accept = '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    fileLabel.append(file);
    const sampleButton = doc.createElement('button');
    sampleButton.type = 'button';
    sampleButton.textContent = 'Use the sample workbook';
    const sheetLabel = doc.createElement('label');
    sheetLabel.textContent = 'Sheet ';
    const sheetSelect = doc.createElement('select');
    sheetLabel.append(sheetSelect);
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Workbook preview';
    let bytes: Uint8Array | undefined;
    let source = '';

    const preview = () => {
      error.textContent = '';
      table.tHead?.remove();
      for (const body of [...table.tBodies]) body.remove();
      if (!bytes) return;
      let result: XlsxImportTable;
      try {
        const range = String(values.range ?? '').trim();
        result = parseXlsxImport(bytes, {
          sheet: chosenSheet,
          headerRow: Number(values.headerRow ?? 1),
          ...(range && { range }),
          readFormulas: values.formulas === 'formulaText' ? 'formulaText' : 'cachedValue',
          fillMerged: values.fillMerged === true,
        });
      } catch (cause) {
        status.textContent = '';
        error.textContent = cause instanceof Error ? cause.message : 'Import failed.';
        return;
      }
      const head = table.createTHead().insertRow();
      for (const header of result.headers) {
        const cell = doc.createElement('th');
        cell.scope = 'col';
        cell.textContent = header;
        head.append(cell);
      }
      const body = table.createTBody();
      for (const row of result.rows.slice(0, 50)) {
        const line = body.insertRow();
        for (const value of row) line.insertCell().textContent = show(value);
      }
      status.textContent = `${source}: ${result.rows.length} rows from ${result.sheet.name}${result.sheet.hidden ? ' (hidden)' : ''}, rows ${result.sourceLines[0] ?? '-'} to ${result.sourceLines.at(-1) ?? '-'}, ${result.dateSystem} date system.`;
    };

    const load = (name: string, data: Uint8Array) => {
      bytes = data;
      source = name;
      sheetSelect.replaceChildren();
      try {
        const sheets = listXlsxSheets(data);
        for (const sheet of sheets) {
          const option = doc.createElement('option');
          option.value = sheet.name;
          option.textContent = sheet.hidden ? `${sheet.name} (hidden)` : sheet.name;
          sheetSelect.append(option);
        }
        if (!sheets.some(({ name: sheetName }) => sheetName === chosenSheet))
          chosenSheet = sheets.find(({ hidden }) => !hidden)?.name ?? sheets[0]?.name ?? '';
        sheetSelect.value = chosenSheet;
      } catch (cause) {
        bytes = undefined;
        status.textContent = '';
        error.textContent = cause instanceof Error ? cause.message : 'Import failed.';
        return;
      }
      preview();
    };

    const loadSample = async () => {
      const base = import.meta.env.BASE_URL.replace(/\/$/u, '');
      const response = await fetch(`${base}/samples/grid-a20-f21-sales.xlsx`);
      if (!response.ok) throw new Error(`Sample download failed (${response.status}).`);
      return new Uint8Array(await response.arrayBuffer());
    };
    const useSample = () => {
      uploaded = undefined;
      loadSample()
        .then((data) => {
          if (!disposed) load('grid-a20-f21-sales.xlsx', data);
        })
        .catch((cause: unknown) => {
          if (!disposed) error.textContent = cause instanceof Error ? cause.message : String(cause);
        });
    };

    sheetSelect.addEventListener('change', () => {
      chosenSheet = sheetSelect.value;
      preview();
    });
    sampleButton.addEventListener('click', useSample);
    file.addEventListener('change', () => {
      const picked = file.files?.[0];
      if (!picked) return;
      void picked.arrayBuffer().then((buffer) => {
        if (disposed) return;
        uploaded = { name: picked.name, bytes: new Uint8Array(buffer) };
        load(uploaded.name, uploaded.bytes);
      });
    });

    target.append(fileLabel, sampleButton, sheetLabel, error, status, table);
    if (uploaded) load(uploaded.name, uploaded.bytes);
    else useSample();
    return () => {
      disposed = true;
    };
  },
} satisfies Example;
