import { createGrid, createPivotRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const pivot = createPivotRows(grid, {
  columns: [
    { id: 'region', enableRowGroup: true },
    { id: 'country', enableRowGroup: true },
    { id: 'revenue', enableValue: true },
  ],
  pivot: { rows: ['region', 'country'], valueFields: [{ columnId: 'revenue' }] },
  onPivotRowsChange: (e) => console.log(e),
});
pivot.expandAllPivotRows();`;

const presets: Record<string, string[]> = {
  'region,country': ['region', 'country'],
  'country,region': ['country', 'region'],
  region: ['region'],
  'region,country,category': ['region', 'country', 'category'],
};

const data = [
  ['Europe', 'Spain'],
  ['Europe', 'France'],
  ['Asia', 'Japan'],
  ['Asia', 'India'],
] as const;

export default {
  featureId: 'GRID-A18-F02',
  title: 'Row zone: hierarchical row fields',
  description:
    'Nest Region, Country and Category as group levels with summed revenue.',
  expectedBehavior:
    'Changing the row fields rebuilds the hierarchy. Expand and collapse affect all groups. The display style switches between one tree column and one column per level.',
  controls: [
    {
      name: 'fields',
      label: 'Row fields',
      type: 'select',
      default: 'region,country',
      options: [
        { value: 'region,country', label: 'Region, Country' },
        { value: 'country,region', label: 'Country, Region' },
        { value: 'region', label: 'Region' },
        {
          value: 'region,country,category',
          label: 'Region, Country, Category',
        },
      ],
    },
    {
      name: 'display',
      label: 'Group display',
      type: 'select',
      default: 'singleColumn',
      options: [
        { value: 'singleColumn', label: 'Single tree column' },
        { value: 'multipleColumns', label: 'One column per level' },
      ],
    },
    {
      name: 'depth',
      label: 'Default expanded depth',
      type: 'number',
      default: 1,
      min: 0,
      max: 3,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'setPivotRows',
      description: 'Sets the row fields.',
    },
    { kind: 'Method', name: 'addPivotRow', description: 'Adds a row field.' },
    {
      kind: 'Method',
      name: 'removePivotRow',
      description: 'Removes a row field.',
    },
    {
      kind: 'Method',
      name: 'expandAllPivotRows',
      description: 'Expands every group.',
    },
    {
      kind: 'Method',
      name: 'collapseAllPivotRows',
      description: 'Collapses every group.',
    },
    {
      kind: 'Event',
      name: 'onPivotRowsChange',
      description: 'Reports the old and new row fields.',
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
    const rows = Array.from({ length: 24 }, (_, i) => {
      const [region, country] = data[i % 4] as readonly [string, string];
      return {
        id: i + 1,
        region,
        country,
        category: i % 2 ? 'Hardware' : 'Software',
        revenue: 10 * (i + 1),
      };
    });
    const grid = createGrid({
      batching: 'sync',
      rows,
      getRowId: (r) => r.id,
      columns: [
        { id: 'region', field: 'region' },
        { id: 'country', field: 'country' },
        { id: 'category', field: 'category' },
        { id: 'revenue', field: 'revenue' },
      ],
    });
    const depth = Math.max(0, Math.min(3, Math.trunc(Number(values.depth))));
    const display =
      values.display === 'multipleColumns' ? 'multipleColumns' : 'singleColumn';
    const pivot = createPivotRows(grid, {
      columns: [
        { id: 'region', enableRowGroup: true },
        { id: 'country', enableRowGroup: true },
        { id: 'category', enableRowGroup: true },
        { id: 'revenue', enableValue: true },
      ],
      pivot: {
        rows: presets[String(values.fields)] ?? ['region'],
        valueFields: [{ columnId: 'revenue' }],
        rowGroupDisplay: display,
        defaultExpandedDepth: Number.isFinite(depth) ? depth : 1,
      },
      onPivotRowsChange: () => draw(),
    });
    const table = doc.createElement('table');
    table.setAttribute('role', 'treegrid');
    table.setAttribute('aria-label', 'Revenue pivot');
    let focusKey: string | undefined;
    const draw = () => {
      table.replaceChildren();
      const cols = pivot.getPivotRowColumns();
      const head = doc.createElement('tr');
      head.setAttribute('role', 'row');
      for (const c of cols) {
        const th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = c.header;
        head.append(th);
      }
      table.append(head);
      const fields = pivot.rows;
      for (const n of pivot.getPivotRowNodes()) {
        const tr = doc.createElement('tr');
        tr.setAttribute('role', 'row');
        tr.setAttribute('aria-level', String(n.level));
        tr.setAttribute('aria-setsize', String(n.setSize));
        tr.setAttribute('aria-posinset', String(n.posInSet));
        if (n.hasChildren) tr.setAttribute('aria-expanded', String(n.expanded));
        tr.tabIndex =
          n.key === (focusKey ?? pivot.getPivotRowNodes()[0]?.key) ? 0 : -1;
        tr.dataset.key = n.key;
        for (const c of cols) {
          const td = doc.createElement('td');
          td.setAttribute('role', 'gridcell');
          if (c.id === 'group') {
            td.style.paddingInlineStart = `${Math.min(n.level - 1, 4) * 16}px`;
            td.textContent = n.label;
          } else if (c.id.startsWith('level:')) {
            td.textContent =
              fields[n.level - 1] === c.id.slice(6) ? n.label : '';
          } else td.textContent = String(n.values[c.id] ?? '');
          tr.append(td);
        }
        tr.addEventListener('keydown', (e) => {
          const r = pivot.handleKey(e.key, n.key);
          if (!r.handled) return;
          e.preventDefault();
          focusKey = r.focusKey ?? n.key;
          draw();
          table
            .querySelector<HTMLElement>(
              `[data-key=${JSON.stringify(focusKey).replace(/"/g, "'")}]`,
            )
            ?.focus();
        });
        table.append(tr);
      }
    };
    const expand = action(doc, 'Expand all', () => {
      pivot.expandAllPivotRows();
      draw();
    });
    const collapse = action(doc, 'Collapse all', () => {
      pivot.collapseAllPivotRows();
      draw();
    });
    draw();
    target.append(expand, collapse, table);
  },
} satisfies Example;
