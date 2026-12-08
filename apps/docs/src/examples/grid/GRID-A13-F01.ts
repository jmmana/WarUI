import { createFormulaModule, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const grid = createGrid({ rows, columns, getRowId });
const formulas = createFormulaModule(grid, {
  formulas: { enabled: true, prefix: '=' },
  columns: [{ id: 'total', allowFormulas: true }],
  onFormulaCommitted: (event) => console.log(event),
});
formulas.getDisplayValue('1', 'total');`;

interface Row {
  id: number;
  item: string;
  qty: number;
  price: number;
  total: string;
}

export default {
  featureId: 'GRID-A13-F01',
  title: 'Opt-in formula support',
  description: 'Budget grid whose Total column holds formulas such as =B1*C1.',
  expectedBehavior:
    'With formulas enabled, Total cells show computed numbers. Disabled, they show the literal text. With allowFormulas off on Total, the text stays plain.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createFormulaModule',
      description: 'Creates the opt-in formula module for a grid.',
    },
    {
      kind: 'Option',
      name: 'formulas.enabled',
      type: 'boolean',
      description: 'Turns formula evaluation on. Defaults to false.',
    },
    {
      kind: 'Option',
      name: 'formulas.prefix',
      type: 'string',
      description: 'Text a formula starts with. Defaults to =.',
    },
    {
      kind: 'Property',
      name: 'allowFormulas',
      type: 'boolean',
      description: 'Per column switch. Defaults to true.',
    },
    {
      kind: 'Method',
      name: 'isFormulaCell',
      description: 'True when a cell holds an evaluated formula.',
    },
    {
      kind: 'Event',
      name: 'formulaCommitted',
      description: 'Fires once when a formula value is committed.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const qty = [2, 3, 4, 6, 5];
    const price = [10, 5, 7, 2, 3];
    let enabled = true;
    let allow = true;
    let prefix = '=';
    let committed = 0;
    let formulas: ReturnType<typeof createFormulaModule<Row>>;
    const columnIds = ['item', 'qty', 'price', 'total'];

    const build = () => {
      const rows: Row[] = qty.map((q, i) => ({
        id: i + 1,
        item: `Item ${i + 1}`,
        qty: q,
        price: price[i] ?? 0,
        total: `${prefix}B${i + 1}*C${i + 1}`,
      }));
      const api = createGrid<Row>({
        batching: 'sync',
        rows,
        getRowId: (r) => String(r.id),
        defaultColDef: { sortable: true },
        columns: [
          { id: 'item', field: 'item', header: 'Item' },
          { id: 'qty', field: 'qty', header: 'Qty' },
          { id: 'price', field: 'price', header: 'Price' },
          { id: 'total', field: 'total', header: 'Total' },
        ],
      });
      formulas = createFormulaModule(api, {
        formulas: { enabled, prefix },
        columns: [{ id: 'total', allowFormulas: allow }],
        onFormulaCommitted() {
          committed++;
          log.value = `${committed} formulas committed`;
        },
      });
      formulas.onChange(() => demo?.refresh());
      return api;
    };

    const demo = mountGridDemo<Row>(target, {
      grid: build(),
      label: 'Budget',
      height: 280,
      selection: 'single',
      editable: [],
      renderCell(cell, row, columnId) {
        if (!columnIds.includes(columnId)) return false;
        const id = String(row.id);
        cell.textContent = formulas.getDisplayValue(id, columnId);
        const description = formulas.getCellDescription(id, columnId);
        if (description) cell.setAttribute('aria-description', description);
        return true;
      },
    });
    const log = demo.output('Formula log', '0 formulas committed', 'Formulas');

    const rebuild = () => {
      const old = demo.grid;
      demo.setGrid(build());
      old.dispose();
    };
    demo.toggle('formulas.enabled', enabled, (on) => {
      enabled = on;
      rebuild();
    });
    demo.toggle('allowFormulas on Total', allow, (on) => {
      allow = on;
      rebuild();
    });
    const prefixInput = demo.input('Formula prefix', {}, (text) => {
      prefix = text || '=';
      rebuild();
    });
    prefixInput.value = prefix;
    const formula = demo.input('New Total formula for row 1', {}, () => {});
    formula.value = `${prefix}B1+C1`;
    demo.button('Commit formula', () =>
      formulas.commit('1', 'total', formula.value),
    );
  },
} satisfies Example;
