import {
  createColumnFilters,
  createGrid,
  numberFilterOperators,
  type ColumnFilters,
  type FilterOperator,
  type InRangeInclusive,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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

    const select = (
      label: string,
      values: readonly string[],
      initial: string,
      onChange: (value: string) => void,
    ) => {
      const el = doc.createElement('select');
      for (const v of values) el.add(new Option(v, v));
      el.value = initial;
      el.addEventListener('change', () => onChange(el.value));
      const wrap = doc.createElement('label');
      wrap.append(`${label} `, el);
      return wrap;
    };
    const inclusiveSelect = select(
      'In range inclusive',
      ['both', 'from', 'to', 'neither'],
      inclusive,
      (value) => {
        inclusive = value as InRangeInclusive;
        build();
      },
    );
    const localeSelect = select(
      'Locale',
      ['en-US', 'de-DE', 'fr-FR'],
      locale,
      (value) => {
        locale = value;
        build();
      },
    );
    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Filter result');
    const json = doc.createElement('pre');
    json.setAttribute('aria-label', 'Filter model');
    const table = doc.createElement('div');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', 'Deals');
    const head = doc.createElement('div');
    head.setAttribute('role', 'rowgroup');
    const body = doc.createElement('div');
    body.setAttribute('role', 'rowgroup');
    table.append(head, body);

    const rowEl = (...cells: HTMLElement[]) => {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr';
      row.append(...cells);
      return row;
    };
    const cell = (role: string, text = '') => {
      const el = doc.createElement('div');
      el.setAttribute('role', role);
      el.textContent = text;
      el.style.cssText = 'padding:2px 6px;min-width:0';
      return el;
    };

    const input = (
      label: string,
      value: string,
      onInput: (text: string) => void,
      errorId: string,
      invalid: boolean,
    ) => {
      const el = doc.createElement('input');
      el.type = 'text';
      el.inputMode = 'decimal';
      el.setAttribute('aria-label', label);
      el.value = value;
      el.style.minWidth = '0';
      if (invalid) {
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', errorId);
      }
      el.addEventListener('input', () => onInput(el.value));
      return el;
    };

    const renderHead = (refocus?: string) => {
      const current = filters;
      if (!current) return;
      head.replaceChildren(
        rowEl(cell('columnheader', 'Customer'), cell('columnheader', 'Amount')),
      );
      const c = current.getFilterRow().find((x) => x.columnId === 'amount');
      if (!c) return;
      const holder = cell('gridcell');
      const error = doc.createElement('span');
      error.id = 'a10f03-error';
      error.setAttribute('role', 'alert');
      error.textContent = c.errorMessage;
      const invalid = c.error !== undefined;
      const fromInput = input(
        c.label,
        from,
        (text) => {
          from = text;
          current.setFilter('amount', text);
          renderHead(c.label);
          renderBody();
        },
        error.id,
        invalid,
      );
      const select = doc.createElement('select');
      select.setAttribute('aria-label', 'Amount operator');
      for (const op of c.operators)
        select.add(new Option(op, op, false, op === operator));
      select.addEventListener('change', () => {
        operator = select.value as FilterOperator;
        current.setFilterOperator('amount', operator);
        renderHead();
        renderBody();
      });
      holder.append(select, fromInput);
      if (c.range) {
        holder.append(
          input(
            c.labelTo,
            to,
            (text) => {
              to = text;
              current.setFilterTo('amount', text);
              renderHead(c.labelTo);
              renderBody();
            },
            error.id,
            invalid,
          ),
        );
      }
      holder.append(error);
      head.append(rowEl(cell('gridcell'), holder));
      if (refocus) {
        const next = head.querySelector<HTMLInputElement>(
          `input[aria-label="${refocus}"]`,
        );
        next?.focus();
        next?.setSelectionRange(next.value.length, next.value.length);
      }
    };
    const renderBody = () => {
      if (!filters || !grid) return;
      const rows = grid.getVisibleRows();
      body.replaceChildren(
        ...rows.map((d) =>
          rowEl(
            cell('gridcell', d.customer),
            cell('gridcell', String(d.amount)),
          ),
        ),
      );
      readout.value = `${filters.getDisplayedRowCount()} of ${deals.length} rows`;
      json.textContent = JSON.stringify(
        filters.getFilterModel('amount') ?? null,
        null,
        2,
      );
    };
    function build() {
      grid?.dispose();
      grid = createGrid<Deal>({
        batching: 'sync',
        rows: deals,
        columns: [
          { id: 'customer', field: 'customer' },
          { id: 'amount', field: 'amount' },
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
      renderHead();
      renderBody();
    }
    target.append(inclusiveSelect, localeSelect, readout, table, json);
    build();
  },
} satisfies Example;
