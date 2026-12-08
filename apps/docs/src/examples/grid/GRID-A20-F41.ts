import {
  createGrid,
  parseCsv,
  validateImport,
  type ColumnDef,
  type InferredColumnType,
  type InferredTypeOverride,
  type TypeInference,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, mountGridView } from './_demo/index.js';

interface Imported {
  id: number;
  name: string;
  joined: unknown;
  amount: unknown;
  active: unknown;
  code: unknown;
}
interface Review {
  id: number;
  column: string;
  type: string;
  format: string;
  confidence: string;
  samples: number;
  mismatches: number;
}

const names = [
  'Ana',
  'Ben',
  'Carla',
  'Dieter',
  'Elif',
  'Farid',
  'Gus',
  'Hana',
  'Ines',
  'Jon',
  'Kira',
  'Leo',
];
const rowsOf = (cells: (i: number) => string[]) =>
  names.map((n, i) => [n, ...cells(i)].join(';')).join('\n');
const pad = (n: number) => String(n).padStart(2, '0');
const head = 'Name;Joined;Amount;Active;Zip code\n';
const files: Record<string, { label: string; text: string }> = {
  us: {
    label: 'Partner A (US: 12/25/2026, 1,234.50, yes/no)',
    text:
      head +
      rowsOf((i) => [
        `${pad(i + 1)}/${pad(13 + i)}/2026`,
        `${1000 + i * 37}.50`,
        i % 3 ? 'yes' : 'no',
        `0${1000 + i}`,
      ]),
  },
  de: {
    label: 'Partner B (Germany: 25.12.2026, 1.234,50, ja/nein)',
    text:
      head +
      rowsOf((i) => [
        `${pad(13 + i)}.${pad(i + 1)}.2026`,
        `"1.${pad(200 + i)},50"`,
        i % 3 ? 'ja' : 'nein',
        `0${2000 + i}`,
      ]),
  },
  es: {
    label: 'Partner C (Spain: 25/12/2026, 1.234,50, sí/no)',
    text:
      head +
      rowsOf((i) => [
        `${pad(13 + i)}/${pad(i + 1)}/2026`,
        `"1.${pad(200 + i)},50"`,
        i % 3 ? 'sí' : 'no',
        `0${3000 + i}`,
      ]),
  },
  messy: {
    label: 'Partner D (ISO dates, one bad amount)',
    text:
      head +
      rowsOf((i) => [
        `2026-${pad(i + 1)}-15`,
        i === 11 ? 'n/a' : `${100 + i}.25`,
        i % 2 ? 'true' : 'false',
        `0${4000 + i}`,
      ]),
  },
};
const types: readonly InferredColumnType[] = [
  'string',
  'number',
  'date',
  'boolean',
];
const importColumns: ValidatedImportColumn[] = [
  { id: 'name', header: 'Name' },
  { id: 'joined', header: 'Joined' },
  { id: 'amount', header: 'Amount' },
  { id: 'active', header: 'Active' },
  { id: 'code', header: 'Zip code' },
];
const gridColumns: ColumnDef<Imported>[] = [
  { id: 'id', field: 'id', header: 'Id', width: 60 },
  { id: 'name', field: 'name', header: 'Name', width: 120 },
  { id: 'joined', field: 'joined', header: 'Joined', width: 150 },
  { id: 'amount', field: 'amount', header: 'Amount', width: 110 },
  { id: 'active', field: 'active', header: 'Active', width: 90 },
  { id: 'code', field: 'code', header: 'Zip code', width: 100 },
];

const source = `const inference = inferColumnTypes(table, { sampleSize: 200, locales: ['de-DE'] });
// inference.columns[2] -> { type: 'number', decimalSeparator: ',', confidence: 0.92, confidenceLabel: 'high', mismatches: 0 }
const result = await validateImport(columns, {
  format: 'csv', file,
  inferTypes: { sampleSize: 200, locales: ['de-DE'], overrides: { amount: { type: 'string' } } },
});
grid.on('typesInferred', (e) => console.log(e.columns));`;

export default {
  featureId: 'GRID-A20-F41',
  title: 'Infer column types on import',
  description:
    'An import dialog proposes a type for each column of a partner file, lets you change it, and loads the rows with those types.',
  expectedBehavior:
    'The review grid shows the proposed type, format and confidence as text. Changing a type updates the preview; Load applies the final types to the grid.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'inferColumnTypes' },
    { kind: 'Field', name: 'inferTypes' },
    { kind: 'Event', name: 'typesInferred' },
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
    const grid = createGrid<Imported>({
      rows: [],
      columns: gridColumns,
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Imported rows',
      height: 260,
    });
    const state = { file: 'us', infer: true, sample: 12, locale: 'en-US' };
    const overrides: Record<string, InferredTypeOverride> = {};
    let rows: Record<string, unknown>[] = [];
    let inference: TypeInference | undefined;
    let run = 0;

    const preview = demo.output('Import preview', 'Choose a file', 'Preview');
    const log = demo.log('Inference events');
    grid.on('typesInferred', (e) =>
      log.add(
        `typesInferred: ${e.columns.map((c) => `${c.header}=${c.type}`).join(', ')}`,
      ),
    );

    const box = demo.box('Review proposed types');
    const selects = doc.createElement('div');
    selects.className = 'wgd-toolbar';
    selects.setAttribute('role', 'group');
    selects.setAttribute('aria-label', 'Column types');
    const reviewGrid = createGrid<Review>({
      rows: [],
      columns: [
        { id: 'column', field: 'column', header: 'Column', width: 110 },
        { id: 'type', field: 'type', header: 'Type', width: 90 },
        { id: 'format', field: 'format', header: 'Format', width: 150 },
        {
          id: 'confidence',
          field: 'confidence',
          header: 'Confidence',
          width: 130,
        },
        { id: 'samples', field: 'samples', header: 'Samples', width: 80 },
        {
          id: 'mismatches',
          field: 'mismatches',
          header: 'Mismatches',
          width: 100,
        },
      ],
      batching: 'sync',
      getRowId: (row) => String(row.id),
    });
    box.append(selects);
    const reviewHost = doc.createElement('div');
    box.append(reviewHost);
    const review = mountGridView(reviewHost, reviewGrid, {
      label: 'Proposed types',
      height: 220,
      selection: 'none',
    });

    const effective = (c: { header: string; type: string }) =>
      (overrides[idOf(c.header)]?.type ?? c.type) as InferredColumnType;
    const idOf = (header: string) =>
      importColumns.find((c) => c.header === header)?.id ?? header;

    const render = async () => {
      const mine = ++run;
      const text = files[state.file]?.text ?? '';
      const table = parseCsv(text, { delimiter: ';' });
      inference = state.infer
        ? grid.inferColumnTypes(table, {
            sampleSize: state.sample,
            locales: [state.locale],
          })
        : undefined;
      selects.replaceChildren();
      const cols = inference?.columns ?? [];
      reviewGrid.setRows(
        cols.map((c, i) => ({
          id: i + 1,
          column: c.header,
          type: effective(c),
          format: overrides[idOf(c.header)]
            ? 'chosen by you'
            : (c.format ?? '-'),
          confidence: `${c.confidenceLabel} (${Math.round(c.confidence * 100)}%)`,
          samples: c.sampleCount,
          mismatches: c.mismatches,
        })),
      );
      for (const c of cols) {
        const label = doc.createElement('label');
        label.className = 'wgd-field';
        label.append(`Type of ${c.header} `);
        const select = doc.createElement('select');
        for (const t of types) {
          const option = doc.createElement('option');
          option.value = t;
          option.textContent = t;
          select.append(option);
        }
        select.value = effective(c);
        select.addEventListener('change', () => {
          overrides[idOf(c.header)] = {
            type: select.value as InferredColumnType,
          };
          void render();
        });
        label.append(select);
        selects.append(label);
      }
      const result = await validateImport(importColumns, {
        format: 'csv',
        file: text,
        delimiter: ';',
        onInvalid: 'importWithErrors',
        inferTypes: state.infer
          ? { sampleSize: state.sample, locales: [state.locale], overrides }
          : false,
      });
      if (mine !== run) return;
      rows = result.rows as Record<string, unknown>[];
      const report = result.getImportReport();
      const first = report.errors
        .slice(0, 3)
        .map((e) => `line ${e.line} ${e.column}: ${e.message}`);
      preview.value = `${report.validCount} valid rows, ${report.invalidCount} with errors.${first.length ? ` ${first.join('; ')}` : ''}`;
    };

    demo.select(
      'Sample file',
      Object.entries(files).map(([k, f]) => [k, f.label] as const),
      (value) => {
        state.file = value;
        for (const key of Object.keys(overrides)) delete overrides[key];
        void render();
      },
      state.file,
    );
    demo.toggle('Infer types', true, (on) => {
      state.infer = on;
      void render();
    });
    demo.input(
      'Sample size',
      { type: 'range', min: '2', max: '12', value: '12' },
      (value) => {
        state.sample = Number(value);
        void render();
      },
    );
    demo.select(
      'Locale',
      [
        ['en-US', 'English (US)'],
        ['de-DE', 'Deutsch'],
        ['es-ES', 'Español'],
        ['fr-FR', 'Français'],
      ],
      (value) => {
        state.locale = value;
        void render();
      },
      state.locale,
    );
    demo.button('Load', () => {
      grid.setRows(
        rows.map((r, i) => ({ id: i + 1, ...r }) as unknown as Imported),
      );
      demo.refresh();
      log.add(`Loaded ${rows.length} rows`);
    });
    void render();
    return () => {
      review.destroy();
      reviewGrid.dispose();
      demo.destroy();
      grid.dispose();
    };
  },
} satisfies Example;
