import {
  acceptedImportTypes,
  parseImportTable,
  registerImportParser,
  unregisterImportParser,
  validateImport,
  type ImportParser,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'register',
      label: 'Register fixed-width parser',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const registered = values.register === true;
    if (registered) registerImportParser(fixedWidth, { replace: true });
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const out = doc.createElement('pre');
    out.tabIndex = 0;
    out.setAttribute('aria-label', 'Import result');
    const load = async (text: string, fileName: string) => {
      alert.textContent = '';
      status.textContent = '';
      out.textContent = '';
      try {
        const table = await parseImportTable({ text, fileName });
        const result = await validateImport(columns, {
          text,
          fileName,
          onInvalid: 'importWithErrors',
        });
        const report = result.getImportReport();
        status.textContent = `Detected ${registered ? 'fixed-width' : 'other'} format: ${table.rows.length} rows, ${report.validCount} valid, ${report.invalidCount} invalid`;
        out.textContent = JSON.stringify(result.rows, null, 2);
      } catch (cause) {
        alert.textContent =
          cause instanceof Error ? cause.message : 'Import failed.';
      }
    };
    const label = doc.createElement('label');
    label.textContent = 'Manifest file ';
    const input = doc.createElement('input');
    input.type = 'file';
    input.accept = '.txt,.csv,.json';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file) void file.text().then((text) => load(text, file.name));
    });
    label.append(input);
    const accepted = doc.createElement('p');
    accepted.textContent = `Accepted types: ${acceptedImportTypes().join(', ')}`;
    target.append(
      label,
      action(
        doc,
        'Load sample manifest',
        () => void load(manifest, 'manifest.txt'),
      ),
      accepted,
      alert,
      status,
      out,
    );
    return () => {
      if (registered) unregisterImportParser('fixed-width');
    };
  },
} satisfies Example;
