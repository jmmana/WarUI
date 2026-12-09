import { createRowAdd, type RowAdd } from '@warlockcode/warui-core';
import type { ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Expense {
  id: number | string;
  date: string;
  description: string;
  category: string;
  amount: number;
}

const categories = ['Travel', 'Meals', 'Lodging', 'Supplies'];
const descriptions = [
  'Team lunch',
  'Taxi to airport',
  'Hotel Berlin',
  'Printer paper',
  'Client dinner',
  'Train ticket',
  'Conference pass',
  'Coffee beans',
  'Rental car',
  'Whiteboard markers',
  'Hostel Lisbon',
  'Parking',
];
const expenses: Expense[] = descriptions.map((description, i) => ({
  id: i + 1,
  date: `2025-03-${String(i + 1).padStart(2, '0')}`,
  description,
  category: categories[i % categories.length] as string,
  amount: 12 + i * 7.5,
}));

const source = `const rowAdd = createRowAdd(api, {
  position: 'top',
  defaultRowValues: () => ({ date: today, category: 'Travel', amount: 0 }),
  onRowAdded: (event) => announce(event.announcement),
});
const { rowId } = rowAdd.addRow();
rowAdd.replaceTempId(rowId, serverId);`;

export default {
  featureId: 'GRID-A14-F22',
  title: 'Row add',
  description:
    'Add rows at the top, at the bottom, after the focused row or through a placeholder, with temporary ids.',
  expectedBehavior:
    'New rows appear in the chosen position with default values and a "New" marker. Typing in the placeholder creates a real row. New rows stay visible while a filter is active.',
  controls: [
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      default: 'top',
      options: [
        { value: 'top', label: 'Top' },
        { value: 'bottom', label: 'Bottom' },
        { value: 'after-focused', label: 'After the focused row' },
      ],
    },
    {
      name: 'placeholder',
      label: 'Pinned new-row placeholder',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'startEditing',
      label: 'Start editing the new row immediately',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'defaults',
      label: 'Default values (JSON)',
      type: 'text',
      default: '{"category":"Travel","amount":0}',
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'addRow',
      description: 'Inserts a row with default values and a temporary id.',
    },
    {
      kind: 'Option',
      name: 'newRowPlaceholder',
      description: 'Typing in the placeholder creates a real row.',
    },
    {
      kind: 'Method',
      name: 'defaultRowValues',
      description: 'Runs for each new row.',
    },
    {
      kind: 'Option',
      name: 'getTempId',
      description: 'Supplies temporary ids.',
    },
    {
      kind: 'Event',
      name: 'onRowAdded',
      description: 'Fires after a row is added.',
    },
    {
      kind: 'Method',
      name: 'rowState',
      description: "Returns 'new' or 'saved'.",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const position =
      values.position === 'bottom' || values.position === 'after-focused'
        ? values.position
        : 'top';
    let rowAdd: RowAdd<Expense> | undefined;
    let last: string | undefined;
    let swaps = 0;
    const columns: ColumnDef<Expense>[] = [
      { id: 'id', field: 'id', header: 'Id', width: 90 },
      { id: 'date', field: 'date', header: 'Date', width: 130 },
      {
        id: 'description',
        field: 'description',
        header: 'Description',
        width: 240,
        valueFormatter: (value, row) =>
          rowAdd?.isDirty(String(row.id))
            ? `New: ${String(value ?? '')}`
            : String(value ?? ''),
      },
      { id: 'category', field: 'category', header: 'Category', width: 140 },
      { id: 'amount', field: 'amount', header: 'Amount', width: 120 },
    ];
    const demo = mountGridDemo<Expense>(target, {
      label: 'Expenses',
      height: 320,
      data: expenses,
      columns,
      gridOptions: {
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
      },
      editable: ['date', 'description', 'category', 'amount'],
      getRows: () => (rowAdd ? rowAdd.getVisibleRows() : expenses),
    });
    const summary = demo.output('Change summary', '0 new rows', 'Changes');
    const announcement = demo.output('New row announcement', '', 'Changes');
    const swapResult = demo.output('Temporary ID swap', '', 'Changes');
    const defaultsStatus = demo.output('Default values status', '', 'Changes');
    const pending = demo.code('Pending changes', '[]');
    const today = new Date().toISOString().slice(0, 10);

    const open = (rowId: string, atBottom: boolean) => {
      const visible = rowAdd?.getVisibleRows() ?? [];
      const index = visible.findIndex((r) => String(r.id) === rowId);
      const grid = demo.root.querySelector<HTMLElement>('[role=grid]');
      if (index < 0 || !grid) return;
      const scrollers: HTMLElement[] = [];
      for (
        let el: HTMLElement | null = grid;
        el && el !== demo.root.parentElement;
        el = el.parentElement
      )
        scrollers.push(el);
      for (const el of scrollers) el.scrollTop = atBottom ? el.scrollHeight : 0;
      const tries = { left: 3 };
      const attempt = () => {
        const cell = grid.querySelector<HTMLElement>(
          `[role=row][aria-rowindex="${index + 2}"] [role=gridcell][aria-colindex="3"]`,
        );
        if (cell) {
          cell.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
          return;
        }
        if (tries.left-- > 0) requestAnimationFrame(attempt);
      };
      requestAnimationFrame(attempt);
    };

    let parsed: Partial<Expense> = {};
    try {
      const value: unknown = JSON.parse(String(values.defaults || '{}'));
      if (typeof value === 'object' && value !== null && !Array.isArray(value))
        parsed = value as Partial<Expense>;
      else throw new Error('not an object');
    } catch {
      defaultsStatus.value = 'Default values must be a JSON object';
    }

    const update = () => {
      if (!rowAdd) return;
      const changes = rowAdd.getChanges();
      const n = changes.length;
      summary.value = `${n} new row${n === 1 ? '' : 's'}`;
      pending.textContent = JSON.stringify(
        changes.map((c) => ({ rowId: c.rowId, type: c.type })),
        null,
        2,
      );
      demo.refresh();
    };

    rowAdd = createRowAdd<Expense>(demo.grid, {
      position,
      startEditing: values.startEditing === true,
      newRowPlaceholder: values.placeholder === true,
      defaultRowValues: () => ({
        description: 'New expense',
        ...parsed,
        date: today,
      }),
      onRowAdded(event) {
        last = event.rowId;
        announcement.value = `${event.announcement}: ${event.rowId}`;
        if (event.startEditing) open(event.rowId, event.position === 'bottom');
      },
    });
    demo.grid.subscribe((s) => s.version, update);
    update();

    demo.input('Filter description', { type: 'search' }, (text) => {
      demo.grid.setPipeline(
        text ? { filterText: { columnId: 'description', text } } : {},
      );
    });
    demo.button('Add row', () => rowAdd?.addRow(), { primary: true });
    demo.button('Cancel last new row', () => {
      if (!last || !rowAdd) return;
      const removed = rowAdd.cancelNewRow(last);
      announcement.value = removed
        ? `Removed ${last}`
        : `${last} was edited or already saved`;
      update();
    });
    demo.button('Swap temporary ID', () => {
      if (!last || !rowAdd) return;
      try {
        const serverId = 1000 + ++swaps;
        const from = last;
        const done = rowAdd.replaceTempId(from, serverId);
        last = undefined;
        swapResult.value = `${from} → ${done.rowId}`;
      } catch (error) {
        swapResult.value =
          error instanceof Error ? error.message : String(error);
      }
      update();
    });
    demo.button('Accept changes', () => {
      rowAdd?.acceptNewRows();
      last = undefined;
      update();
    });

    if (values.placeholder === true) {
      const doc = target.ownerDocument;
      const box = demo.box('New row placeholder');
      const inputs: HTMLInputElement[] = [];
      for (const [column, label] of [
        ['description', 'New row description'],
        ['amount', 'New row amount'],
      ] as const) {
        const wrapper = doc.createElement('label');
        wrapper.className = 'wgd-field';
        const input = doc.createElement('input');
        input.type = column === 'amount' ? 'number' : 'text';
        input.addEventListener('input', () => {
          rowAdd?.placeholderInput(
            column,
            column === 'amount' ? Number(input.value) || 0 : input.value,
          );
        });
        inputs.push(input);
        wrapper.append(label, input);
        box.append(wrapper);
      }
      const finish = doc.createElement('button');
      finish.type = 'button';
      finish.className = 'wgd-btn';
      finish.textContent = 'Finish new row';
      finish.addEventListener('click', () => {
        rowAdd?.resetPlaceholder();
        for (const input of inputs) input.value = '';
      });
      box.append(finish);
    }
  },
} satisfies Example;
