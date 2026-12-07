import {
  createGrid,
  type ImportCommitMode,
  type ImportCommitOptions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Item {
  sku: string;
  name: string;
  price: number;
}
const pad = (n: number) => `SKU-${String(n).padStart(3, '0')}`;
const existing = (): Item[] =>
  Array.from({ length: 50 }, (_, i) => ({
    sku: pad(i + 1),
    name: `Product ${i + 1}`,
    price: 10 + i,
  }));
/** 40 updates (price +5, names changed on the first 10) and 5 new products. */
const updateFile = (): Item[] => [
  ...Array.from({ length: 40 }, (_, i) => ({
    sku: pad(i + 1),
    name: i < 10 ? `Renamed ${i + 1}` : `Product ${i + 1}`,
    price: 15 + i,
  })),
  ...Array.from({ length: 5 }, (_, i) => ({
    sku: pad(51 + i),
    name: `New product ${51 + i}`,
    price: 99,
  })),
];

const source = `const grid = createGrid({ columns, rows, getRowId: (r) => r.sku, history: {} });
const options = { mode: 'upsert', keyField: 'sku', upsertFields: ['price'] };
const summary = grid.previewImport(file, options); // { inserted, updated, unchanged, deleted }
grid.commitImport(file, options);                  // one batch, one history entry
grid.on('importCommitted', (e) => console.log(e.changedRowIds));
grid.undoImport();                                 // rows, order and selection restored`;

export default {
  featureId: 'GRID-A20-F22',
  title: 'Import commit modes with undo',
  description:
    'Append, replace or upsert imported rows, review the diff summary, then undo.',
  expectedBehavior:
    'The summary shows inserted, updated, unchanged and deleted rows before commit. Undo import restores the exact prior state.',
  controls: [],
  api: [
    { kind: 'Method', name: 'previewImport' },
    { kind: 'Method', name: 'commitImport' },
    { kind: 'Method', name: 'undoImport' },
    { kind: 'Method', name: 'getImportUndoState' },
    { kind: 'Event', name: 'importCommitted' },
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
    const grid = createGrid<Item>({
      rows: existing(),
      columns: [
        { id: 'sku', field: 'sku', header: 'SKU', width: 140 },
        { id: 'name', field: 'name', header: 'Product', width: 240 },
        { id: 'price', field: 'price', header: 'Price', width: 120 },
      ],
      getRowId: (row) => row.sku,
      defaultColDef: { sortable: true },
      history: {},
      batching: 'sync',
    });
    const demo = mountGridDemo<Item>(target, {
      grid,
      label: 'Products',
      rowId: (row) => row.sku,
    });
    let mode: ImportCommitMode = 'upsert';
    let key = 'sku';
    let mapped = false;
    const options = (): ImportCommitOptions => ({
      mode,
      ...(mode === 'upsert' && { keyField: key }),
      ...(mapped && { upsertFields: ['price'] }),
    });
    const file = updateFile();
    const summary = demo.output('Import preview', '', 'Import');
    const result = demo.output('Import result', '', 'Import');
    const count = demo.output('Row count', '', 'Import');
    const reason = doc.createElement('p');
    reason.id = `import-undo-reason-${Math.random().toString(36).slice(2)}`;
    demo.box('Import').append(reason);

    const describe = () => {
      try {
        const s = grid.previewImport(file, options());
        summary.value = `Preview: ${s.inserted} inserted, ${s.updated} updated, ${s.unchanged} unchanged, ${s.deleted} deleted`;
      } catch (error) {
        summary.value = `Import blocked: ${(error as Error).message}`;
      }
    };
    demo.select(
      'Mode',
      [
        ['append', 'Append'],
        ['replace', 'Replace'],
        ['upsert', 'Upsert'],
      ],
      (value) => {
        mode = value as ImportCommitMode;
        describe();
      },
      mode,
    );
    demo.select(
      'Key column',
      [
        ['sku', 'SKU'],
        ['name', 'Product name'],
      ],
      (value) => {
        key = value;
        describe();
      },
    );
    demo.toggle('Update only mapped fields', mapped, (on) => {
      mapped = on;
      describe();
    });
    demo.button(
      'Commit import',
      () => {
        try {
          grid.commitImport(file, options());
        } catch (error) {
          result.value = `Import blocked: ${(error as Error).message}`;
        }
        sync();
      },
      { primary: true },
    );
    const undo = demo.button('Undo import', () => {
      if (grid.undoImport()) result.value = 'Import undone';
      sync();
    });
    undo.setAttribute('aria-describedby', reason.id);
    demo.button('Edit SKU-001', () => {
      grid.setRows(
        grid
          .getState()
          .rows.map((r) => (r.sku === 'SKU-001' ? { ...r, price: 1 } : r)),
      );
      sync();
    });
    const sync = () => {
      const state = grid.getImportUndoState();
      undo.disabled = !state.available;
      reason.textContent = state.available
        ? 'Undo restores the rows, their order and the selection from before the import.'
        : (state.reason ?? '');
      count.value = `${grid.getState().rows.length} rows`;
      describe();
    };
    grid.on('importCommitted', (e) => {
      result.value = `Committed: ${e.inserted} inserted, ${e.updated} updated, ${e.unchanged} unchanged, ${e.deleted} deleted`;
    });
    sync();
  },
} satisfies Example;
