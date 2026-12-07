import {
  createColumnFilters,
  createGrid,
  numberFilterOperators,
  type ColumnFilters,
  type FilterOperator,
  type InRangeInclusive,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Deal {
  id: number;
  customer: string;
  amount: number;
}

const amounts = [
  0, 9, 10, 500, 1200.5, 9999, 10000, 10000.5, 25000, 50000, 50000.5, 100000,
];
const deals: Deal[] = amounts.map((amount, i) => ({
  id: i + 1,
  customer: `Customer ${String.fromCharCode(65 + i)}`,
  amount,
}));

const source = `const filters = createColumnFilters(grid, {
  enableFiltering: true,
  columnDefs: [{
    id: 'amount',
    headerName: 'Amount',
    filterType: 'number',
    filterParams: { locale: 'de-DE', inRangeInclusive: 'both' },
  }],
});
filters.setFilterOperator('amount', 'inRange');
filters.setFilter('amount', '10.000,5');
filters.setFilterTo('amount', '50.000');
filters.getFilterModel('amount'); // { type: 'number', operator: 'inRange', value: 10000.5, valueTo: 50000 }`;

export default {
  featureId: 'GRID-A10-F03',
  title: 'Number filter with comparisons and ranges',
  description:
    'A numeric filter with equals, notEquals, lessThan, lessThanOrEqual, greaterThan, greaterThanOrEqual and inRange, parsed by locale.',
  expectedBehavior:
    "Choosing inRange reveals a second 'To' input. With de-DE, typing '10.000,5' is parsed as 10000.5. Toggling inclusivity changes whether the boundary values match. Unparseable input or From greater than To marks the field invalid and leaves the displayed rows unchanged.",
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDefs[].filterType',
      description: "'number' enables the numeric filter.",
    },
    {
      kind: 'Option',
      name: 'filterParams.inRangeInclusive',
      description: "'both', 'from', 'to' or 'neither'. Defaults to 'both'.",
    },
    {
      kind: 'Option',
      name: 'filterParams.numberParser',
      description: 'Custom parser for typed text and string cell values.',
    },
    {
      kind: 'Option',
      name: 'filterParams.allowedCharPattern',
      description: 'Pattern each typed character must match.',
    },
    {
      kind: 'Option',
      name: 'filterParams.epsilon',
      description: 'Equality tolerance. Defaults to exact comparison.',
    },
    {
      kind: 'Method',
      name: 'setFilterTo',
      description: 'Sets the upper bound of an inRange filter.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let locale = 'en-US';
    let inclusive: InRangeInclusive = 'both';
    let operator: FilterOperator = 'greaterThan';
    let from = '0';
    let to = '';
    let filters: ColumnFilters | undefined;
    let grid: ReturnType<typeof createGrid<Deal>> | undefined;
    let demo: ReturnType<typeof mountGridDemo<Deal>> | undefined;
    let readout: HTMLOutputElement | undefined;
    let json: HTMLPreElement | undefined;

    const makeInput = (onInput: (text: string) => void) => {
      const el = doc.createElement('input');
      el.type = 'text';
      el.inputMode = 'decimal';
      el.addEventListener('input', () => onInput(el.value));
      return el;
    };
    const holder = doc.createElement('span');
    holder.style.cssText =
      'display:flex;flex-wrap:wrap;gap:4px;align-items:center;min-inline-size:0';
    const operatorSelect = doc.createElement('select');
    operatorSelect.setAttribute('aria-label', 'Amount operator');
    operatorSelect.addEventListener('change', () => {
      operator = operatorSelect.value as FilterOperator;
      filters?.setFilterOperator('amount', operator);
      update();
    });
    const fromInput = makeInput((text) => {
      from = text;
      filters?.setFilter('amount', text);
      update();
    });
    const toInput = makeInput((text) => {
      to = text;
      filters?.setFilterTo('amount', text);
      update();
    });
    const error = doc.createElement('span');
    error.id = 'a10f03-error';
    error.setAttribute('role', 'alert');
    error.style.cssText =
      'color:var(--wgd-danger);font-size:12px;font-weight:600';
    const sync = () => {
      const c = filters?.getFilterRow().find((x) => x.columnId === 'amount');
      if (!c) return;
      operatorSelect.replaceChildren(
        ...c.operators.map((op) => new Option(op, op, false, op === operator)),
      );
      operatorSelect.value = operator;
      fromInput.setAttribute('aria-label', c.label);
      toInput.setAttribute('aria-label', c.labelTo);
      if (fromInput.value !== from) fromInput.value = from;
      if (toInput.value !== to) toInput.value = to;
      const invalid = c.error !== undefined;
      for (const el of [fromInput, toInput]) {
        if (invalid) {
          el.setAttribute('aria-invalid', 'true');
          el.setAttribute('aria-describedby', error.id);
        } else {
          el.removeAttribute('aria-invalid');
          el.removeAttribute('aria-describedby');
        }
      }
      error.textContent = c.errorMessage;
      holder.replaceChildren(
        operatorSelect,
        fromInput,
        ...(c.range ? [toInput] : []),
        error,
      );
    };
    function update() {
      if (!filters) return;
      if (readout)
        readout.value = `${filters.getDisplayedRowCount()} of ${deals.length} rows`;
      if (json)
        json.textContent = JSON.stringify(
          filters.getFilterModel('amount') ?? null,
          null,
          2,
        );
      demo?.refresh();
    }
    function build() {
      grid?.dispose();
      grid = createGrid<Deal>({
        batching: 'sync',
        rows: deals,
        columns: [
          { id: 'customer', field: 'customer', header: 'Customer', width: 200 },
          { id: 'amount', field: 'amount', header: 'Amount', width: 380 },
        ],
        getRowId: (row) => row.id,
      });
      filters = createColumnFilters(grid, {
        enableFiltering: true,
        columnDefs: [
          { id: 'customer', headerName: 'Customer', filterable: false },
          {
            id: 'amount',
            headerName: 'Amount',
            filterType: 'number',
            filterParams: {
              operators: numberFilterOperators,
              defaultOperator:
                operator as (typeof numberFilterOperators)[number],
              locale,
              inRangeInclusive: inclusive,
            },
          },
        ],
      });
      filters.setFilter('amount', from);
      filters.setFilterTo('amount', to);
      if (demo) demo.setGrid(grid);
      update();
    }
    const initial = createGrid<Deal>({
      batching: 'sync',
      rows: deals,
      columns: [
        { id: 'customer', field: 'customer', header: 'Customer' },
        { id: 'amount', field: 'amount', header: 'Amount' },
      ],
      getRowId: (row) => row.id,
    });
    demo = mountGridDemo(target, {
      grid: initial,
      label: 'Deals',
      selection: 'none',
      editable: [],
      height: 300,
      headerExtras: (columnId) => {
        if (columnId !== 'amount' || !filters) return undefined;
        sync();
        return holder;
      },
    });
    demo.select(
      'In range inclusive',
      ['both', 'from', 'to', 'neither'].map((v) => [v, v] as const),
      (value) => {
        inclusive = value as InRangeInclusive;
        build();
      },
      inclusive,
    );
    demo.select(
      'Locale',
      ['en-US', 'de-DE', 'fr-FR'].map((v) => [v, v] as const),
      (value) => {
        locale = value;
        build();
      },
      locale,
    );
    readout = demo.output('Filter result', '', 'Filter result');
    json = demo.code('Serialized amount model');
    json.setAttribute('aria-label', 'Filter model');
    build();
  },
} satisfies Example;
