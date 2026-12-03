import { createFormulaModule, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'enabled',
      label: 'formulas.enabled',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'allow',
      label: 'allowFormulas on Total',
      type: 'checkbox',
      default: true,
    },
    { name: 'prefix', label: 'Formula prefix', type: 'text', default: '=' },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const prefix =
      typeof values.prefix === 'string' && values.prefix ? values.prefix : '=';
    const qty = [2, 3, 4, 6, 5];
    const price = [10, 5, 7, 2, 3];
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
      getRowId: (r) => r.id,
      columns: [
        { id: 'item', field: 'item', header: 'Item' },
        { id: 'qty', field: 'qty', header: 'Qty' },
        { id: 'price', field: 'price', header: 'Price' },
        { id: 'total', field: 'total', header: 'Total' },
      ],
    });
    let committed = 0;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Formula log');
    status.textContent = '0 formulas committed';
    const formulas = createFormulaModule(api, {
      formulas: { enabled: values.enabled === true, prefix },
      columns: [{ id: 'total', allowFormulas: values.allow === true }],
      onFormulaCommitted() {
        committed++;
        status.textContent = `${committed} formulas committed`;
      },
    });
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Budget');
    const head = table.createTHead().insertRow();
    for (const label of ['Item', 'Qty', 'Price', 'Total']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const paint = () => {
      body.replaceChildren();
      for (const row of api.getVisibleRows()) {
        const id = String(row.id);
        const tr = body.insertRow();
        for (const column of ['item', 'qty', 'price', 'total']) {
          const td = tr.insertCell();
          td.textContent = formulas.getDisplayValue(id, column);
          const description = formulas.getCellDescription(id, column);
          if (description) td.setAttribute('aria-description', description);
        }
      }
    };
    formulas.onChange(paint);
    paint();
    const label = doc.createElement('label');
    label.textContent = 'New Total formula for row 1 ';
    const input = doc.createElement('input');
    input.type = 'text';
    input.value = `${prefix}B1+C1`;
    label.append(input);
    const commit = action(doc, 'Commit formula', () =>
      formulas.commit('1', 'total', input.value),
    );
    target.append(table, label, commit, status);
  },
} satisfies Example;
