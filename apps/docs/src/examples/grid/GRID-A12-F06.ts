import {
  createMultiRangeSelection,
  createStatusBar,
  type StatusAggregate,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Invoice {
  id: number;
  invoice: string;
  customer: string;
  amount: number | string | null;
  paid: number | null;
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
const customers = ['Acme Labs', 'Brightwave', 'Cobalt Systems', 'Dunmore'];
const fixed: Invoice['amount'][] = [100, 250.5, 'n/a', null, 49.5];

const invoices: Invoice[] = Array.from({ length: 40 }, (_, i) => {
  let amount: Invoice['amount'] = 20 + ((i * 37) % 300) + 0.25 * (i % 4);
  if (i < fixed.length) amount = fixed[i] as Invoice['amount'];
  else if (i % 7 === 0) amount = '';
  else if (i % 11 === 0) amount = 'n/a';
  else if (i % 13 === 0) amount = null;
  return {
    id: i,
    invoice: `INV-${1000 + i}`,
    customer: customers[i % customers.length] as string,
    amount,
    paid: i % 3 === 0 ? null : 10 * (i % 9),
  };
});

const money = (value: unknown) =>
  typeof value === 'number' ? currency.format(value) : String(value ?? '');

const source = `const bar = createStatusBar(grid, {
  selection: createMultiRangeSelection(grid),
  statusBar: { aggregates: ['sum', 'avg', 'min', 'max', 'count'], position: 'bottom', dedupe: true },
  onAggregatesChange: (aggregates) => console.log(aggregates),
});
bar.render(container);`;

const checks: [StatusAggregate, string][] = [
  ['sum', 'Sum'],
  ['avg', 'Average'],
  ['min', 'Min'],
  ['max', 'Max'],
  ['count', 'Count'],
];

export default {
  featureId: 'GRID-A12-F06',
  title: 'Status bar aggregates',
  description:
    'A status bar shows Sum, Average, Min, Max and Count for the selected cells, using raw values.',
  expectedBehavior:
    'Selecting cells updates the aggregates. Text cells add to Count but not to Sum. Aggregates are hidden when fewer than 2 cells are selected.',
  controls: [
    ...checks.map(([name, label]) => ({
      name,
      label,
      type: 'checkbox' as const,
      default: true,
    })),
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      default: 'bottom',
      options: [
        { value: 'bottom', label: 'Bottom' },
        { value: 'top', label: 'Top' },
      ],
    },
    {
      name: 'dedupe',
      label: 'Dedupe overlapping cells',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'statusBar.enabled',
      description: 'Turns the status bar on or off.',
    },
    {
      kind: 'Property',
      name: 'statusBar.aggregates',
      description: 'Which aggregates are shown.',
    },
    {
      kind: 'Property',
      name: 'statusBar.position',
      description: 'Top or bottom placement hint.',
    },
    {
      kind: 'Event',
      name: 'selection:aggregatesChange',
      description: 'Fires once per change of the aggregates.',
    },
    {
      kind: 'Method',
      name: 'getSelectionAggregates()',
      description: 'Computes the aggregates of the current selection.',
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
    const demo = mountGridDemo<Invoice>(target, {
      data: invoices,
      columns: [
        { id: 'invoice', field: 'invoice', header: 'Invoice', width: 130 },
        { id: 'customer', field: 'customer', header: 'Customer', width: 180 },
        {
          id: 'amount',
          field: 'amount',
          header: 'Amount',
          width: 140,
          valueFormatter: money,
        },
        {
          id: 'paid',
          field: 'paid',
          header: 'Paid',
          width: 140,
          valueFormatter: money,
        },
      ],
      label: 'Invoices',
      selection: 'none',
      editable: [],
      height: 360,
      gridOptions: { getRowId: (row) => String(row.id) },
    });
    const grid = demo.grid;
    const gridRoot = demo.root.querySelector<HTMLElement>('[role=grid]');
    const sync = () => {
      bar.refresh();
      paint();
    };
    const selection = createMultiRangeSelection(grid, {
      platform: 'other',
      onRangeChange: sync,
      onRangeChangeEnd: sync,
    });
    const aggregates = checks
      .filter(([name]) => values[name] === true)
      .map(([name]) => name);
    const bar = createStatusBar(grid, {
      selection,
      statusBar: {
        aggregates,
        position: values.position === 'top' ? 'top' : 'bottom',
        dedupe: values.dedupe === true,
      },
    });
    const { element } = bar.render(demo.root, {
      className: 'wgd-status',
      itemClassName: 'wgd-stat',
    });
    if (values.position === 'top')
      demo.panel.previousElementSibling?.before(element);
    else demo.panel.before(element);
    demo.button('Clear selection', () => selection.clearRangeSelection());

    const at = (event: Event) => {
      const cell = (event.target as Element | null)?.closest?.(
        '[role=gridcell]',
      );
      const row = cell?.closest('[role=row]');
      if (!cell || !row) return undefined;
      const rowIndex = Number(row.getAttribute('aria-rowindex')) - 2;
      const col = cell.getAttribute('aria-colindex');
      const columnIndex = col
        ? Number(col) - 1
        : [...(row.querySelectorAll('[role=gridcell]') ?? [])].indexOf(cell);
      return Number.isInteger(rowIndex) && rowIndex >= 0 && columnIndex >= 0
        ? { rowIndex, columnIndex }
        : undefined;
    };
    function paint() {
      if (!gridRoot) return;
      for (const cell of gridRoot.querySelectorAll<HTMLElement>(
        '[role=gridcell]',
      )) {
        const p = at({ target: cell } as unknown as Event);
        const on = !!p && selection.isCellSelected(p.rowIndex, p.columnIndex);
        cell.style.backgroundColor = on
          ? 'color-mix(in srgb, var(--war-color-primary, #3b82f6) 28%, transparent)'
          : '';
        if (on) cell.setAttribute('aria-selected', 'true');
        else cell.removeAttribute('aria-selected');
      }
    }
    if (gridRoot) {
      gridRoot.style.userSelect = 'none';
      gridRoot.addEventListener(
        'pointerdown',
        (event) => {
          if (event.button !== 0) return;
          const p = at(event);
          if (p)
            selection.pointerDown(p, {
              ctrlKey: event.ctrlKey || event.metaKey,
            });
        },
        true,
      );
      gridRoot.addEventListener('pointermove', (event) => {
        if (!selection.isDragging()) return;
        const p = at(event);
        if (p) selection.pointerMove(p);
      });
      target.ownerDocument.addEventListener('pointerup', () =>
        selection.pointerUp(),
      );
      new MutationObserver(paint).observe(gridRoot, {
        childList: true,
        subtree: true,
      });
    }
  },
} satisfies Example;
