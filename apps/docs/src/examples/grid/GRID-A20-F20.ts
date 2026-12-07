import {
  createGrid,
  importJson,
  validateImport,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const columns: ValidatedImportColumn[] = [
  { id: 'id', header: 'ID', importType: 'number', required: true },
  { id: 'name', header: 'Name' },
  { id: 'city', header: 'City', importAliases: ['address.city'] },
  { id: 'joined', header: 'Joined', importType: 'date' },
];

const samples: Record<string, { text: string; rowsPath: string }> = {
  flat: {
    rowsPath: '',
    text: '[\n  {"id": 1, "name": "Ada", "city": "Oslo", "joined": "2024-01-02"},\n  {"id": 2, "name": "Lin", "city": "Lima"}\n]',
  },
  nested: {
    rowsPath: 'data.items',
    text: '{"data": {"items": [\n  {"id": 1, "name": "Ada", "address": {"city": "Oslo"}},\n  {"id": 2, "name": "Lin", "address": {"city": "Lima"}}\n]}}',
  },
  schema: {
    rowsPath: '',
    text: '{"schema":[{"id":"id","header":"ID","key":"id","type":"number"},{"id":"name","header":"Name","key":"name","type":"string"},{"id":"joined","header":"Joined","key":"joined","type":"date"}],"rows":[{"id":1,"name":"Ada","joined":"2024-01-02T00:00:00.000Z"}]}',
  },
};
const source = `const result = await validateImport(columns, { format: 'json', text, rowsPath: 'data.items', flattenNested: true });
grid.setRows(result.importedRows);`;

export default {
  featureId: 'GRID-A20-F20',
  title: 'Import JSON payloads',
  description:
    'Paste JSON, pick a rows path and import it through the same mapping and validation as CSV.',
  expectedBehavior:
    'Valid JSON shows a preview and auto-mapping; schema-wrapped exports map by column id.',
  controls: [],
  api: [
    { kind: 'Method', name: 'importJson' },
    { kind: 'Property', name: 'rowsPath', type: 'string' },
    { kind: 'Property', name: 'flattenNested', type: 'boolean' },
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
    type Imported = Record<string, unknown> & { key: string };
    const grid = createGrid<Imported>({
      batching: 'sync',
      defaultColDef: { sortable: true },
      getRowId: (row) => row.key,
      rows: [],
      columns: columns.map(({ id, header }) => ({
        id,
        header: header ?? id,
        field: id,
        width: 180,
        valueFormatter: (value: unknown) =>
          value instanceof Date
            ? value.toISOString().slice(0, 10)
            : String(value ?? ''),
      })),
    });
    const demo = mountGridDemo<Imported>(target, {
      grid,
      label: 'Imported rows',
      rowId: (row) => row.key,
      height: 220,
    });
    let sample = samples.flat!;
    let typedPath = '';
    let flatten = true;
    const label = doc.createElement('label');
    label.textContent = 'JSON payload ';
    const area = doc.createElement('textarea');
    area.rows = 7;
    area.value = sample.text;
    label.append(area);
    demo.box('Source').append(label);
    const status = demo.output('Import status', '', 'Result');
    const error = doc.createElement('p');
    error.id = 'json-import-error';
    error.setAttribute('role', 'alert');
    demo.box('Result').append(error);
    let token = 0;
    const run = () => {
      const current = ++token;
      const options = {
        format: 'json' as const,
        text: area.value,
        rowsPath: typedPath.trim() || sample.rowsPath,
        flattenNested: flatten,
      };
      error.textContent = '';
      area.removeAttribute('aria-describedby');
      area.removeAttribute('aria-invalid');
      void validateImport(columns, options)
        .then((result) => {
          if (current !== token || grid.isDisposed()) return;
          const mapped = importJson(columns, options).mapping;
          status.value = `${result.rows.length} rows, mapped columns: ${mapped.filter(Boolean).join(', ')}`;
          grid.setRows(
            result.rows.map((row, index) => ({ ...row, key: String(index) })),
          );
        })
        .catch((cause: unknown) => {
          if (current !== token || grid.isDisposed()) return;
          status.value = '';
          grid.setRows([]);
          error.textContent =
            cause instanceof Error ? cause.message : 'Import failed.';
          area.setAttribute('aria-describedby', error.id);
          area.setAttribute('aria-invalid', 'true');
        });
    };
    demo.select(
      'Sample payload',
      [
        ['flat', 'Flat'],
        ['nested', 'Nested'],
        ['schema', 'Schema-wrapped'],
      ],
      (value) => {
        sample = samples[value] ?? samples.flat!;
        area.value = sample.text;
        run();
      },
    );
    demo.input('Rows path', {}, (value) => {
      typedPath = value;
      run();
    });
    demo.toggle('Flatten nested', flatten, (on) => {
      flatten = on;
      run();
    });
    area.addEventListener('input', run);
    run();
  },
} satisfies Example;
