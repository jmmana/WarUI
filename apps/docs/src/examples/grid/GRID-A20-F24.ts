import {
  createGrid,
  acceptedImportTypes,
  parseImportTable,
  registerImportParser,
  unregisterImportParser,
  validateImport,
  type ImportParser,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const columns: ValidatedImportColumn[] = [
  { id: 'carrier', header: 'Carrier', required: true },
  { id: 'tracking', header: 'Tracking', required: true },
  { id: 'weight', header: 'Weight', importType: 'number' },
];
const manifest =
  'CARRIER   TRACKING  WEIGHT\nAcme      AC-1001   12.5\nBolt      BT-2002   abc\n';

const fixedWidth: ImportParser = {
  id: 'fixed-width',
  label: 'Fixed-width',
  extensions: ['txt'],
  mimeTypes: [],
  sniff: (sample) => /^CARRIER\s{2,}/u.test(sample),
  async *parse(input) {
    const text =
      typeof input === 'string' ? input : new TextDecoder().decode(input);
    const lines = text.split(/\r?\n/u);
    const head = lines[0] ?? '';
    const starts = [...head.matchAll(/\S+/gu)].map((m) => m.index);
    const cut = (line: string) =>
      starts.map((start, i) => line.slice(start, starts[i + 1]).trim());
    yield { type: 'header', values: cut(head) };
    for (const [i, line] of lines.slice(1).entries())
      if (line.trim()) yield { type: 'row', values: cut(line), line: i + 2 };
  },
};
const source = `registerImportParser(fixedWidthParser);
const result = await validateImport(columns, { text, fileName: 'manifest.txt' });`;

export default {
  featureId: 'GRID-A20-F24',
  title: 'Register an import parser',
  description:
    'A fixed-width parser plugs into detection, mapping and validation.',
  expectedBehavior:
    'Once registered the manifest is detected as fixed-width; otherwise Unsupported file type is shown.',
  controls: [],
  api: [
    { kind: 'Method', name: 'registerImportParser' },
    { kind: 'Method', name: 'unregisterImportParser' },
    { kind: 'Interface', name: 'ImportParser' },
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
    type Shipment = Record<string, unknown> & { key: string };
    const grid = createGrid<Shipment>({
      batching: 'sync',
      defaultColDef: { sortable: true },
      getRowId: (row) => row.key,
      rows: [],
      columns: columns.map(({ id, header }) => ({
        id,
        header: header ?? id,
        field: id,
        width: 200,
      })),
    });
    const demo = mountGridDemo<Shipment>(target, {
      grid,
      label: 'Shipments',
      rowId: (row) => row.key,
      height: 220,
      emptyText: 'Load a manifest to fill the grid.',
    });
    let registered = false;
    const label = doc.createElement('label');
    label.textContent = 'Manifest file ';
    const input = doc.createElement('input');
    input.type = 'file';
    input.accept = '.txt,.csv,.json';
    label.append(input);
    const accepted = doc.createElement('p');
    demo.box('Source').append(label, accepted);
    const status = demo.output('Import status', '', 'Result');
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    demo.box('Result').append(alert);
    const reset = () => {
      alert.textContent = '';
      status.value = '';
      grid.setRows([]);
      accepted.textContent = `Accepted types: ${acceptedImportTypes().join(', ')}`;
    };
    const load = async (text: string, fileName: string) => {
      reset();
      try {
        const table = await parseImportTable({ text, fileName });
        const result = await validateImport(columns, {
          text,
          fileName,
          onInvalid: 'importWithErrors',
        });
        if (grid.isDisposed()) return;
        const report = result.getImportReport();
        status.value = `Detected ${registered ? 'fixed-width' : 'other'} format: ${table.rows.length} rows, ${report.validCount} valid, ${report.invalidCount} invalid`;
        grid.setRows(
          result.rows.map((row, index) => ({ ...row, key: String(index) })),
        );
      } catch (cause) {
        alert.textContent =
          cause instanceof Error ? cause.message : 'Import failed.';
      }
    };
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file) void file.text().then((text) => load(text, file.name));
    });
    demo.toggle('Register fixed-width parser', registered, (on) => {
      registered = on;
      if (on) registerImportParser(fixedWidth, { replace: true });
      else unregisterImportParser('fixed-width');
      reset();
    });
    demo.button(
      'Load sample manifest',
      () => void load(manifest, 'manifest.txt'),
      { primary: true },
    );
    reset();
  },
} satisfies Example;
