import {
  createColumnFilters,
  createGrid,
  textFilterOperators,
  type ColumnFilters,
  type TextFilterOperator,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Person {
  id: number;
  name: string;
  email: string;
  city: string;
}

const people: Person[] = [
  { id: 1, name: 'Ana Ruiz', email: 'ana@example.org', city: 'Lima' },
  { id: 2, name: 'Ben Carter', email: 'ben@example.com', city: 'Oslo' },
  { id: 3, name: 'Carla Gómez', email: 'carla@example.org', city: 'Quito' },
  { id: 4, name: 'Dev Patel', email: 'dev@corp.example.org', city: 'Pune' },
  { id: 5, name: 'Eva Lind', email: 'eva@mail.net', city: 'Oslo' },
  { id: 6, name: 'Ana Ruiz', email: 'ana.ruiz@example.com', city: 'Cusco' },
];

const headers = { name: 'Name', email: 'Email', city: 'City' } as const;
type ColumnId = keyof typeof headers;
const ids = Object.keys(headers) as ColumnId[];

const source = `const filters = createColumnFilters(grid, {
  enableFiltering: true,
  columnDefs: [{
    id: 'email',
    headerName: 'Email',
    filterType: 'text',
    filterParams: { operators: ['contains', 'endsWith'], defaultOperator: 'contains' },
  }],
});
filters.setFilterOperator('email', 'endsWith');
filters.setFilter('email', '@example.org');
filters.getFilterModel('email'); // { type: 'text', operator: 'endsWith', value: '@example.org' }`;

export default {
  featureId: 'GRID-A10-F02',
  title: 'Text filter operators',
  description:
    'A text filter with contains, notContains, equals, notEquals, startsWith and endsWith, chosen from an operator menu next to the input.',
  expectedBehavior:
    'Changing the operator re-evaluates the current value immediately. Restricting operators removes the excluded ones from the menu. The JSON viewer always shows the active {type, operator, value}.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDefs[].filterType',
      description: "'text' is the only filter type so far.",
    },
    {
      kind: 'Option',
      name: 'columnDefs[].filterParams.operators',
      description: 'Operators the menu offers. An empty list warns.',
    },
    {
      kind: 'Option',
      name: 'columnDefs[].filterParams.defaultOperator',
      description: 'Initial operator.',
    },
    {
      kind: 'Option',
      name: 'columnDefs[].filterParams.trimInput',
      description: 'Trim typed whitespace. Defaults to false.',
    },
    {
      kind: 'Method',
      name: 'setFilterOperator',
      description: 'Changes the operator and re-evaluates the value.',
    },
    {
      kind: 'Method',
      name: 'getFilterModel',
      description: 'Returns { type, operator, value } for a column.',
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
    const allowed = new Set<TextFilterOperator>(textFilterOperators);
    let defaultOperator: TextFilterOperator = 'contains';
    let value = '';
    let operator: TextFilterOperator = 'contains';
    let filters: ColumnFilters | undefined;
    let grid: ReturnType<typeof createGrid<Person>> | undefined;

    const restrict = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Available operators';
    restrict.append(legend);
    for (const op of textFilterOperators) {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = true;
      const label = doc.createElement('label');
      label.append(input, ` ${op}`);
      input.addEventListener('change', () => {
        if (input.checked) allowed.add(op);
        else allowed.delete(op);
        build();
      });
      restrict.append(label);
    }
    const defaultSelect = doc.createElement('select');
    for (const op of textFilterOperators) defaultSelect.add(new Option(op, op));
    const defaultLabel = doc.createElement('label');
    defaultLabel.append('Default operator ', defaultSelect);
    defaultSelect.addEventListener('change', () => {
      defaultOperator = defaultSelect.value as TextFilterOperator;
      operator = defaultOperator;
      build();
    });
    const warning = doc.createElement('p');
    warning.setAttribute('role', 'alert');
    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Filter result');
    const json = doc.createElement('pre');
    json.setAttribute('aria-label', 'Filter model');
    const table = doc.createElement('div');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', 'People');
    const head = doc.createElement('div');
    head.setAttribute('role', 'rowgroup');
    const body = doc.createElement('div');
    body.setAttribute('role', 'rowgroup');

    const rowEl = (...cells: HTMLElement[]) => {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr)';
      row.append(...cells);
      return row;
    };
    const cell = (role: string, text: string) => {
      const el = doc.createElement('div');
      el.setAttribute('role', role);
      el.textContent = text;
      el.style.cssText = 'padding:2px 6px;min-width:0';
      return el;
    };

    const operatorMenu = (current: ColumnFilters, columnId: string) => {
      const cellData = current
        .getFilterRow()
        .find((c) => c.columnId === columnId);
      const wrap = doc.createElement('span');
      wrap.style.position = 'relative';
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = current.getFilterOperator(columnId);
      button.setAttribute('aria-haspopup', 'listbox');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', cellData?.operatorLabel ?? '');
      const list = doc.createElement('ul');
      list.setAttribute('role', 'listbox');
      list.setAttribute(
        'aria-label',
        `${headers[columnId as ColumnId]} operators`,
      );
      list.tabIndex = -1;
      list.hidden = true;
      list.style.cssText =
        'position:absolute;z-index:2;margin:0;padding:2px;list-style:none;background:Canvas;border:1px solid #8886';
      let activeIndex = 0;
      const options = current.getAvailableOperators(columnId);
      const items = options.map((op) => {
        const li = doc.createElement('li');
        li.setAttribute('role', 'option');
        li.textContent = op;
        li.id = `a10f02-${columnId}-${op}`;
        li.addEventListener('click', () => choose(op));
        return li;
      });
      list.append(...items);
      const mark = () => {
        items.forEach((li, i) => {
          li.setAttribute('aria-selected', String(options[i] === operator));
          li.style.fontWeight = i === activeIndex ? '700' : '';
        });
        list.setAttribute(
          'aria-activedescendant',
          items[activeIndex]?.id ?? '',
        );
      };
      const close = (focus: boolean) => {
        list.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        if (focus) button.focus();
      };
      const choose = (op: TextFilterOperator) => {
        operator = op;
        current.setFilterOperator(columnId, op);
        renderHead();
        renderBody();
        const next = head.querySelector<HTMLButtonElement>(
          'button[aria-haspopup]',
        );
        next?.focus();
      };
      const open = () => {
        activeIndex = Math.max(0, options.indexOf(operator));
        list.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        mark();
        list.focus();
      };
      button.addEventListener('click', () =>
        list.hidden ? open() : close(true),
      );
      list.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown')
          activeIndex = Math.min(items.length - 1, activeIndex + 1);
        else if (event.key === 'ArrowUp')
          activeIndex = Math.max(0, activeIndex - 1);
        else if (event.key === 'Enter' || event.key === ' ') {
          const op = options[activeIndex];
          if (op) choose(op);
          event.preventDefault();
          return;
        } else if (event.key === 'Escape') {
          close(true);
          return;
        } else return;
        event.preventDefault();
        mark();
      });
      wrap.append(button, list);
      return { wrap, open };
    };

    const renderHead = () => {
      const current = filters;
      if (!current) return;
      head.replaceChildren(
        rowEl(...ids.map((id) => cell('columnheader', headers[id]))),
      );
      head.append(
        rowEl(
          ...current.getFilterRow().map((c) => {
            const holder = cell('gridcell', '');
            if (!c.filterable) return holder;
            const input = doc.createElement('input');
            input.type = 'search';
            input.setAttribute('aria-label', c.label);
            input.value = c.value;
            input.style.minWidth = '0';
            input.addEventListener('input', () => {
              value = input.value;
              current.setFilter(c.columnId, input.value);
              renderBody();
            });
            holder.append(input);
            if (c.columnId === 'email') {
              const menu = operatorMenu(current, c.columnId);
              input.addEventListener('keydown', (event) => {
                if (event.altKey && event.key === 'ArrowDown') {
                  event.preventDefault();
                  menu.open();
                }
              });
              holder.append(menu.wrap);
            }
            return holder;
          }),
        ),
      );
    };
    const renderBody = () => {
      if (!filters || !grid) return;
      const rows = grid.getVisibleRows();
      body.replaceChildren(
        ...rows.map((p) =>
          rowEl(...ids.map((id) => cell('gridcell', String(p[id])))),
        ),
      );
      readout.value = `${filters.getDisplayedRowCount()} of ${people.length} rows`;
      json.textContent = JSON.stringify(
        filters.getFilterModel('email') ?? null,
        null,
        2,
      );
    };
    function build() {
      grid?.dispose();
      warning.textContent = '';
      const operators = textFilterOperators.filter((op) => allowed.has(op));
      grid = createGrid<Person>({
        batching: 'sync',
        rows: people,
        columns: ids.map((id) => ({ id, field: id })),
        getRowId: (row) => row.id,
      });
      const fallback = operators.includes(defaultOperator)
        ? defaultOperator
        : operators[0];
      filters = createColumnFilters(grid, {
        enableFiltering: true,
        onWarning: (message) => {
          warning.textContent = message;
        },
        columnDefs: ids.map((id) => ({
          id,
          headerName: headers[id],
          filterType: 'text',
          ...(id === 'email' && {
            filterParams: {
              operators,
              ...(fallback && { defaultOperator: fallback }),
            },
          }),
        })),
      });
      const available = filters.getAvailableOperators('email');
      operator = available.includes(operator)
        ? operator
        : (available[0] ?? 'contains');
      filters.setFilterOperator('email', operator);
      filters.setFilter('email', value);
      renderHead();
      renderBody();
    }
    table.append(head, body);
    target.append(restrict, defaultLabel, warning, readout, table, json);
    build();
  },
} satisfies Example;
