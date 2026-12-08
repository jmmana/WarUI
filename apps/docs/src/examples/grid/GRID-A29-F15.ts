import { createGrid, sanitizeGridImport } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Imported {
  id: string;
  name?: string;
}

const source = `sanitizeGridImport(json, { dangerousKeys: 'rename', maxRows: 1000, maxBytes: 1_000_000, onImportRejected });`;
const deep = `${'{"a":'.repeat(60)}1${'}'.repeat(60)}`;
const feeds: Record<string, string> = {
  clean: '[{"id":"1","name":"Ada"},{"id":"2","name":"Grace"}]',
  polluting:
    '[{"id":"1","__proto__":{"polluted":true}},{"id":"2","constructor":{"prototype":{"polluted":true}}}]',
  oversized: JSON.stringify(
    Array.from({ length: 50 }, (_, i) => ({
      id: String(i),
      note: 'x'.repeat(200),
    })),
  ),
  nested: `[{"id":"1","data":${deep}}]`,
};

export default {
  featureId: 'GRID-A29-F15',
  title: 'Robust data import and prototype pollution guards',
  description:
    'Untrusted rows are copied with own properties only, with row, size and depth limits.',
  expectedBehavior:
    'The pollution indicator stays no for every feed. Oversized and too-deep feeds are rejected with a reason. Renamed keys get a safe prefix.',
  controls: [],
  api: [
    { kind: 'Method', name: 'sanitizeGridImport' },
    { kind: 'Method', name: 'sanitizeGridTransaction' },
    { kind: 'Property', name: 'importOptions.maxRows' },
    { kind: 'Property', name: 'importOptions.maxBytes' },
    { kind: 'Property', name: 'importOptions.dangerousKeys' },
    { kind: 'Property', name: 'onImportRejected' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    let feed = 'polluting';
    let mode: 'reject' | 'rename' = 'reject';
    let maxRows = 100;
    let maxBytes = 4000;

    const grid = createGrid<Imported>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: [],
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 100 },
        { id: 'name', field: 'name', header: 'Name', width: 200 },
      ],
    });
    const demo = mountGridDemo<Imported>(target, {
      grid,
      label: 'Imported rows',
      height: 220,
      selection: 'single',
      editable: [],
      hideStatus: true,
      emptyText: 'Nothing imported.',
    });
    const status = demo.output('Import status', '', 'Import');
    const polluted = demo.output('Prototype check', '', 'Import');
    const out = demo.code('Imported rows JSON');

    const apply = () => {
      const result = sanitizeGridImport(feeds[feed] ?? '[]', {
        maxRows,
        maxBytes,
        maxDepth: 8,
        dangerousKeys: mode,
      });
      status.value = result.ok
        ? `Imported ${result.rows.length} rows. Renamed keys: ${result.renamed.map((r) => `${r.from} to ${r.to}`).join(', ') || 'none'}.`
        : `${result.message} (${result.code})`;
      polluted.value = `Object.prototype polluted? ${'polluted' in {} ? 'yes' : 'no'}`;
      out.textContent = result.ok
        ? JSON.stringify(result.rows, null, 2).slice(0, 800)
        : '';
      grid.setRows(result.ok ? (result.rows as Imported[]) : []);
      demo.refresh();
    };
    demo.select(
      'Feed',
      Object.keys(feeds).map((k) => [k, k] as const),
      (value) => {
        feed = value;
        apply();
      },
      feed,
    );
    demo.select(
      'Dangerous keys',
      [
        ['reject', 'Reject'],
        ['rename', 'Rename'],
      ],
      (value) => {
        mode = value as typeof mode;
        apply();
      },
      mode,
    );
    const rowsInput = demo.input(
      'Max rows',
      { type: 'number', min: '1', max: '1000' },
      (value) => {
        maxRows = Number(value) || 1;
        apply();
      },
    );
    rowsInput.value = String(maxRows);
    const bytesInput = demo.input(
      'Max bytes',
      { type: 'number', min: '100', max: '100000' },
      (value) => {
        maxBytes = Number(value) || 100;
        apply();
      },
    );
    bytesInput.value = String(maxBytes);
    apply();
  },
} satisfies Example;
