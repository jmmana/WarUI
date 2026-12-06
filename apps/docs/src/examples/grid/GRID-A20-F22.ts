import {
  createGrid,
  type ImportCommitMode,
  type ImportCommitOptions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      default: 'upsert',
      options: [
        { label: 'Append', value: 'append' },
        { label: 'Replace', value: 'replace' },
        { label: 'Upsert', value: 'upsert' },
      ],
    },
    {
      name: 'key',
      label: 'Key column',
      type: 'select',
      default: 'sku',
      options: [
        { label: 'SKU', value: 'sku' },
        { label: 'Product name', value: 'name' },
      ],
    },
    {
      name: 'mapped',
      label: 'Update only mapped fields',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid<Item>({
      rows: existing(),
      columns: [
        { id: 'sku', field: 'sku' },
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
      ],
      getRowId: (row) => row.sku,
      history: {},
      batching: 'sync',
    });
    const options: ImportCommitOptions = {
      mode: values.mode as ImportCommitMode,
      ...(values.mode === 'upsert' && { keyField: String(values.key) }),
      ...(values.mapped === true && { upsertFields: ['price'] }),
    };
    const file = updateFile();
    const summary = doc.createElement('p');
    summary.setAttribute('role', 'status');
    const result = doc.createElement('p');
    result.setAttribute('role', 'status');
    const reason = doc.createElement('p');
    reason.id = `import-undo-reason-${Math.random().toString(36).slice(2)}`;
    const count = doc.createElement('p');
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Products';
    const head = table.createTHead().insertRow();
    for (const label of ['SKU', 'Product', 'Price']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const wrap = doc.createElement('div');
    wrap.style.maxHeight = '14rem';
    wrap.style.overflow = 'auto';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Products table');
    wrap.append(table);

    const describe = () => {
      try {
        const s = grid.previewImport(file, options);
        summary.textContent = `Preview: ${s.inserted} inserted, ${s.updated} updated, ${s.unchanged} unchanged, ${s.deleted} deleted`;
      } catch (error) {
        summary.textContent = `Import blocked: ${(error as Error).message}`;
      }
    };
    const undo = action(doc, 'Undo import', () => {
      if (grid.undoImport()) result.textContent = 'Import undone';
      sync();
    });
    undo.setAttribute('aria-describedby', reason.id);
    const sync = () => {
      const state = grid.getImportUndoState();
      undo.disabled = !state.available;
      reason.textContent = state.available
        ? 'Undo restores the rows, their order and the selection from before the import.'
        : (state.reason ?? '');
      body.replaceChildren();
      for (const row of grid.getState().rows) {
        const tr = body.insertRow();
        tr.insertCell().textContent = row.sku;
        tr.insertCell().textContent = row.name;
        tr.insertCell().textContent = String(row.price);
      }
      count.textContent = `${grid.getState().rows.length} rows`;
      describe();
    };
    grid.on('importCommitted', (e) => {
      result.textContent = `Committed: ${e.inserted} inserted, ${e.updated} updated, ${e.unchanged} unchanged, ${e.deleted} deleted`;
    });
    const commit = action(doc, 'Commit import', () => {
      try {
        grid.commitImport(file, options);
      } catch (error) {
        result.textContent = `Import blocked: ${(error as Error).message}`;
      }
      sync();
    });
    const edit = action(doc, 'Edit SKU-001', () => {
      grid.setRows(
        grid
          .getState()
          .rows.map((r) => (r.sku === 'SKU-001' ? { ...r, price: 1 } : r)),
      );
      sync();
    });
    sync();
    target.append(summary, result, commit, undo, edit, reason, count, wrap);
    return () => grid.dispose();
  },
} satisfies Example;
