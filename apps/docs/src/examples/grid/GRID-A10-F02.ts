import {
  createColumnFilters,
  createGrid,
  textFilterOperators,
  type ColumnFilters,
  type TextFilterOperator,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    let demo: ReturnType<typeof mountGridDemo<Person>> | undefined;
    let extras = new Map<string, { el: HTMLElement; sync: () => void }>();

    const warning = doc.createElement('p');
    warning.setAttribute('role', 'alert');
    let readout: HTMLOutputElement | undefined;
    let json: HTMLPreElement | undefined;

    const operatorMenu = (current: ColumnFilters, columnId: string) => {
      const wrap = doc.createElement('span');
      wrap.style.position = 'relative';
      const button = doc.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'listbox');
      button.setAttribute('aria-expanded', 'false');
      const list = doc.createElement('ul');
      list.setAttribute('role', 'listbox');
      list.setAttribute(
        'aria-label',
        `${headers[columnId as ColumnId]} operators`,
      );
      list.tabIndex = -1;
      list.hidden = true;
      list.style.cssText =
        'position:absolute;inset-inline-end:0;z-index:5;margin:0;padding:4px;list-style:none;background:var(--wgd-bg);color:var(--wgd-fg);border:1px solid var(--wgd-strong-line);border-radius:6px;font-size:12px;white-space:nowrap';
      let activeIndex = 0;
      const options = current.getAvailableOperators(columnId);
      const items = options.map((op) => {
        const li = doc.createElement('li');
        li.setAttribute('role', 'option');
        li.textContent = op;
        li.id = `a10f02-${columnId}-${op}`;
        li.style.cssText = 'padding:2px 8px;cursor:pointer';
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
        close(true);
        update();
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
      const sync = () => {
        const cell = current
          .getFilterRow()
          .find((c) => c.columnId === columnId);
        button.textContent = current.getFilterOperator(columnId);
        button.setAttribute('aria-label', cell?.operatorLabel ?? '');
      };
      return { wrap, open, sync };
    };

    const makeExtra = (current: ColumnFilters, columnId: string) => {
      const holder = doc.createElement('span');
      holder.style.cssText =
        'display:flex;gap:4px;align-items:center;flex:1;min-inline-size:0';
      const input = doc.createElement('input');
      input.type = 'search';
      input.addEventListener('input', () => {
        value = input.value;
        current.setFilter(columnId, input.value);
        update();
      });
      holder.append(input);
      let menu: ReturnType<typeof operatorMenu> | undefined;
      if (columnId === 'email') {
        menu = operatorMenu(current, columnId);
        input.addEventListener('keydown', (event) => {
          if (event.altKey && event.key === 'ArrowDown') {
            event.preventDefault();
            menu?.open();
          }
        });
        holder.append(menu.wrap);
      }
      return {
        el: holder,
        sync: () => {
          const cell = current
            .getFilterRow()
            .find((c) => c.columnId === columnId);
          if (cell) {
            input.setAttribute('aria-label', cell.label);
            if (input.value !== cell.value) input.value = cell.value;
          }
          menu?.sync();
        },
      };
    };

    function update() {
      if (!filters || !grid) return;
      readout &&
        (readout.value = `${filters.getDisplayedRowCount()} of ${people.length} rows`);
      if (json)
        json.textContent = JSON.stringify(
          filters.getFilterModel('email') ?? null,
          null,
          2,
        );
      demo?.refresh();
    }
    function build() {
      grid?.dispose();
      warning.textContent = '';
      const operators = textFilterOperators.filter((op) => allowed.has(op));
      grid = createGrid<Person>({
        batching: 'sync',
        rows: people,
        columns: ids.map((id) => ({
          id,
          field: id,
          header: headers[id],
          width: 260,
        })),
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
      extras = new Map();
      if (demo) demo.setGrid(grid);
      update();
    }

    const initial = createGrid<Person>({
      batching: 'sync',
      rows: people,
      columns: ids.map((id) => ({ id, field: id, header: headers[id] })),
      getRowId: (row) => row.id,
    });
    demo = mountGridDemo(target, {
      grid: initial,
      label: 'People',
      selection: 'none',
      editable: [],
      height: 300,
      headerExtras: (columnId) => {
        if (!filters) return undefined;
        let extra = extras.get(columnId);
        if (!extra) {
          extra = makeExtra(filters, columnId);
          extras.set(columnId, extra);
        }
        extra.sync();
        return extra.el;
      },
    });
    for (const op of textFilterOperators)
      demo.toggle(op, true, (on) => {
        if (on) allowed.add(op);
        else allowed.delete(op);
        build();
      });
    demo.select(
      'Default operator',
      textFilterOperators.map((op) => [op, op] as const),
      (v) => {
        defaultOperator = v as TextFilterOperator;
        operator = defaultOperator;
        build();
      },
    );
    demo.panel.append(warning);
    readout = demo.output('Filter result', '', 'Filter result');
    json = demo.code('Serialized email model');
    json.setAttribute('aria-label', 'Filter model');
    build();
  },
} satisfies Example;
