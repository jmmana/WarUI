import { createRecalcEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const engine = createRecalcEngine({ formulas: { debugFlashRecalc: true } });
engine.on('recalculated', ({ changedCells }) => console.log(changedCells));
engine.setCell('A5', 9);
engine.getDependents('C5');
engine.recalculate({ full: true });`;

const rows = 1000;
const shown = 20;
const totalRow = rows + 1;

export default {
  featureId: 'GRID-A13-F05',
  title: 'Dependency graph and incremental recalculation',
  description: 'Edit a quantity and see only the dependent totals recalculate.',
  expectedBehavior:
    'Editing Qty in row 5 recalculates only that Total and the grand total (counter 2). A full recalc recalculates every formula.',
  controls: [
    {
      name: 'flash',
      label: 'Flash recalculated cells',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'trace',
      label: 'Trace precedents and dependents',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'getDependents',
      description: 'Cells that depend on an address.',
    },
    {
      kind: 'Method',
      name: 'getPrecedents',
      description: 'Cells an address reads.',
    },
    {
      kind: 'Method',
      name: 'recalculate',
      description: 'Recalculates every formula with { full: true }.',
    },
    {
      kind: 'Event',
      name: 'recalculated',
      description: 'Lists the changed cell addresses.',
    },
    {
      kind: 'Property',
      name: 'formulas.debugFlashRecalc',
      type: 'boolean',
      description: 'Hint to flash recalculated cells.',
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
    const engine = createRecalcEngine({
      formulas: { debugFlashRecalc: values.flash === true },
    });
    const initial: Record<string, number | string> = {};
    for (let r = 1; r <= rows; r++) {
      initial[`A${r}`] = (r % 5) + 1;
      initial[`B${r}`] = 10 + (r % 7);
      initial[`C${r}`] = `=A${r}*B${r}`;
    }
    initial[`C${totalRow}`] = `=SUM(C1:C${rows})`;
    engine.setCells(initial);

    const show = (address: string): string => {
      const v = engine.getValue(address);
      if (v !== null && typeof v === 'object') return v.error;
      return String(v ?? '');
    };
    const counter = doc.createElement('p');
    counter.setAttribute('role', 'status');
    counter.setAttribute('aria-label', 'Recalculation counter');
    counter.textContent = 'Recalculated cells: 0';

    const table = doc.createElement('table');
    table.createCaption().textContent = 'Orders';
    const head = table.createTHead().insertRow();
    for (const label of ['Row', 'Qty', 'Price', 'Total']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const totals = new Map<string, HTMLTableCellElement>();
    for (let r = 1; r <= shown; r++) {
      const row = body.insertRow();
      const header = doc.createElement('th');
      header.scope = 'row';
      header.textContent = `Row ${r}`;
      row.append(header);
      const qty = row.insertCell();
      const input = doc.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.setAttribute('aria-label', `Qty row ${r}`);
      input.value = show(`A${r}`);
      input.addEventListener('input', () => {
        const n = Number(input.value);
        if (input.value === '' || !Number.isFinite(n)) return;
        engine.setCell(`A${r}`, n);
      });
      qty.append(input);
      row.insertCell().textContent = show(`B${r}`);
      totals.set(`C${r}`, row.insertCell());
    }
    const foot = body.insertRow();
    const label = doc.createElement('th');
    label.scope = 'row';
    label.textContent = 'Grand total';
    foot.append(label);
    foot.insertCell();
    foot.insertCell();
    totals.set(`C${totalRow}`, foot.insertCell());
    const refresh = () => {
      for (const [address, cell] of totals) cell.textContent = show(address);
    };
    refresh();

    const reduce =
      doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
        .matches === true;
    engine.on('recalculated', ({ changedCells }) => {
      counter.textContent = `Recalculated cells: ${changedCells.length}`;
      refresh();
      if (!engine.isFlashEnabled()) return;
      for (const address of changedCells) {
        const cell = totals.get(address);
        if (!cell) continue;
        cell.dataset.flash = 'true';
        cell.style.outline = '2px solid #b45309';
        if (!reduce) cell.style.background = '#fde68a';
        setTimeout(() => {
          delete cell.dataset.flash;
          cell.style.outline = '';
          cell.style.background = '';
        }, 1500);
      }
    });

    const full = action(doc, 'Full recalc', () => {
      engine.recalculate({ full: true });
    });
    target.append(full, counter, table);

    if (values.trace === true) {
      const panel = doc.createElement('section');
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Trace');
      const field = doc.createElement('label');
      field.textContent = 'Selected cell ';
      const input = doc.createElement('input');
      input.type = 'text';
      input.value = 'C5';
      field.append(input);
      const lists = doc.createElement('div');
      const update = () => {
        lists.replaceChildren();
        try {
          for (const [name, items] of [
            ['Precedents', engine.getPrecedents(input.value)],
            ['Dependents', engine.getDependents(input.value)],
          ] as const) {
            const heading = doc.createElement('h3');
            heading.textContent = name;
            const list = doc.createElement('ul');
            list.setAttribute('aria-label', name);
            for (const item of items.slice(0, 50)) {
              const li = doc.createElement('li');
              li.textContent = item;
              list.append(li);
            }
            lists.append(heading, list);
          }
        } catch {
          lists.textContent = 'Enter a cell address such as C5';
        }
      };
      input.addEventListener('input', update);
      update();
      panel.append(field, lists);
      target.append(panel);
    }
  },
} satisfies Example;
