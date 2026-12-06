import {
  importJson,
  validateImport,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'sample',
      label: 'Sample payload',
      type: 'select',
      default: 'flat',
      options: [
        { label: 'Flat', value: 'flat' },
        { label: 'Nested', value: 'nested' },
        { label: 'Schema-wrapped', value: 'schema' },
      ],
    },
    { name: 'rowsPath', label: 'Rows path', type: 'text', default: '' },
    {
      name: 'flatten',
      label: 'Flatten nested',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const sample = samples[String(values.sample)] ?? samples.flat!;
    const label = doc.createElement('label');
    label.textContent = 'JSON payload ';
    const area = doc.createElement('textarea');
    area.rows = 7;
    area.cols = 60;
    area.value = sample.text;
    label.append(area);
    const error = doc.createElement('p');
    error.id = 'json-import-error';
    error.setAttribute('role', 'alert');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const out = doc.createElement('pre');
    out.tabIndex = 0;
    out.setAttribute('aria-label', 'Imported rows');
    let token = 0;
    const run = () => {
      const current = ++token;
      const rowsPath = String(values.rowsPath ?? '').trim() || sample.rowsPath;
      const options = {
        format: 'json' as const,
        text: area.value,
        rowsPath,
        flattenNested: values.flatten === true,
      };
      error.textContent = '';
      area.removeAttribute('aria-describedby');
      area.removeAttribute('aria-invalid');
      void validateImport(columns, options)
        .then((result) => {
          if (current !== token) return;
          const mapped = importJson(columns, options).mapping;
          status.textContent = `${result.rows.length} rows, mapped columns: ${mapped.filter(Boolean).join(', ')}`;
          out.textContent = JSON.stringify(result.rows, null, 2);
        })
        .catch((cause: unknown) => {
          if (current !== token) return;
          status.textContent = '';
          out.textContent = '';
          error.textContent =
            cause instanceof Error ? cause.message : 'Import failed.';
          area.setAttribute('aria-describedby', error.id);
          area.setAttribute('aria-invalid', 'true');
        });
    };
    area.addEventListener('input', run);
    run();
    target.append(label, error, status, out);
  },
} satisfies Example;
