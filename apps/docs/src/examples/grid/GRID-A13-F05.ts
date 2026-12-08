import { createGrid, createRecalcEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Line {
  id: number;
  label: string;
  qty: number;
  price: number;
  total: number;
}

const source = `const engine = createRecalcEngine({ formulas: { debugFlashRecalc: true } });
engine.on('recalculated', ({ changedCells }) => console.log(changedCells));
engine.setCell('A5', 9);
engine.getDependents('C5');
engine.recalculate({ full: true });`;

const rows = 1000;
const totalRow = rows + 1;

export default {
  featureId: 'GRID-A13-F05',
  title: 'Dependency graph and incremental recalculation',
  description: 'Edit a quantity and see only the dependent totals recalculate.',
  expectedBehavior:
    'Editing Qty in row 5 recalculates only that Total and the grand total (counter 2). A full recalc recalculates every formula.',
  controls: [],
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
  render(target) {
    let flash = true;
    let engine = createRecalcEngine({ formulas: { debugFlashRecalc: flash } });
    let flashed = new Set<number>();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = (address: string): string => {
      const v = engine.getValue(address);
      if (v !== null && typeof v === 'object') return v.error;
      return String(v ?? '');
    };

    const build = () => {
      engine = createRecalcEngine({ formulas: { debugFlashRecalc: flash } });
      const initial: Record<string, number | string> = {};
      for (let r = 1; r <= rows; r++) {
        initial[`A${r}`] = (r % 5) + 1;
        initial[`B${r}`] = 10 + (r % 7);
        initial[`C${r}`] = `=A${r}*B${r}`;
      }
      initial[`C${totalRow}`] = `=SUM(C1:C${rows})`;
      engine.setCells(initial);
      engine.on('recalculated', ({ changedCells }) => {
        counter.value = `Recalculated cells: ${changedCells.length}`;
        grand.set(show(`C${totalRow}`));
        if (engine.isFlashEnabled()) {
          flashed = new Set(
            changedCells
              .filter((address) => address !== `C${totalRow}`)
              .map((address) => Number(address.slice(1))),
          );
          clearTimeout(timer);
          timer = setTimeout(() => {
            flashed = new Set();
            demo.refresh();
          }, 1500);
        }
        demo.refresh();
      });
      return createGrid<Line>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        rows: Array.from({ length: rows }, (_, i) => ({
          id: i + 1,
          label: `Row ${i + 1}`,
          qty: (((i + 1) % 5) + 1) as number,
          price: 10 + ((i + 1) % 7),
          total: 0,
        })),
        columns: [
          { id: 'label', field: 'label', header: 'Row', width: 120 },
          { id: 'qty', field: 'qty', header: 'Qty', width: 120 },
          { id: 'price', field: 'price', header: 'Price', width: 120 },
          { id: 'total', field: 'total', header: 'Total', width: 140 },
        ],
      });
    };

    const demo = mountGridDemo<Line>(target, {
      grid: build(),
      label: 'Orders',
      height: 400,
      selection: 'single',
      editable: ['qty'],
      onEdit(edit) {
        const n = Number(edit.newValue);
        if (Number.isFinite(n)) engine.setCell(`A${edit.rowId}`, n);
      },
      cellClass: (row, columnId) =>
        columnId === 'total' && flashed.has(row.id) ? 'is-crash' : undefined,
      renderCell(cell, row, columnId) {
        if (columnId !== 'total') return false;
        cell.textContent = show(`C${row.id}`);
        return true;
      },
    });
    const grand = demo.stat('Grand total', show(`C${totalRow}`));
    const counter = demo.output(
      'Recalculation counter',
      'Recalculated cells: 0',
      'Recalculation',
    );

    demo.button('Full recalc', () => {
      engine.recalculate({ full: true });
    });
    demo.toggle('Flash recalculated cells', flash, (on) => {
      flash = on;
      const old = demo.grid;
      demo.setGrid(build());
      old.dispose();
      grand.set(show(`C${totalRow}`));
      counter.value = 'Recalculated cells: 0';
    });

    const trace = demo.box('Trace');
    trace.style.display = 'none';
    const field = demo.input('Selected cell', {}, () => update());
    field.value = 'C5';
    const lists = target.ownerDocument.createElement('div');
    trace.append(lists);
    function update() {
      const doc = target.ownerDocument;
      lists.replaceChildren();
      try {
        for (const [name, items] of [
          ['Precedents', engine.getPrecedents(field.value)],
          ['Dependents', engine.getDependents(field.value)],
        ] as const) {
          const heading = doc.createElement('h4');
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
    }
    demo.toggle('Trace precedents and dependents', false, (on) => {
      trace.style.display = on ? '' : 'none';
      if (on) update();
    });
  },
} satisfies Example;
