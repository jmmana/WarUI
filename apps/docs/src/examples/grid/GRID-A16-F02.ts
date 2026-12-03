import { createGrid, type GridRowGroup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const columns = [
  { id: 'region', field: 'region' },
  { id: 'country', field: 'country' },
  { id: 'product', field: 'product' },
  { id: 'status', field: 'status' },
] as const;
const rows = [
  {
    id: '1',
    region: 'North',
    country: 'Canada',
    product: 'Ink',
    status: 'Ready',
  },
  {
    id: '2',
    region: 'North',
    country: 'Canada',
    product: 'Paper',
    status: 'Ready',
  },
  {
    id: '3',
    region: 'North',
    country: 'USA',
    product: 'Ink',
    status: 'Pending',
  },
  {
    id: '4',
    region: 'South',
    country: 'Colombia',
    product: 'Paper',
    status: 'Ready',
  },
];
const source = `const api = createGrid({ rows, columns, grouping: { groupBy: ['region', 'country'], indentPerLevel: 16 } });
api.setGroupBy(['country', 'region']);
console.log(api.getGroupedRows());`;
const choices = [
  { value: 'region,country', label: 'Region then Country' },
  { value: 'country,region', label: 'Country then Region' },
  {
    value: 'region,country,product',
    label: 'Region then Country then Product',
  },
  {
    value: 'region,country,product,status',
    label: 'Region then Country then Product then Status',
  },
];
const expansionByTarget = new WeakMap<HTMLElement, Map<string, boolean>>();

export default {
  featureId: 'GRID-A16-F02',
  title: 'Nest groups across columns',
  description: 'Explore ordered grouping levels and their rolled-up counts.',
  expectedBehavior:
    'Reorder or add grouping levels and adjust indentation. Use the arrow keys on a group to reveal or collapse its children.',
  controls: [
    {
      name: 'levels',
      label: 'Grouping order',
      type: 'select',
      default: 'region,country',
      options: choices,
    },
    {
      name: 'indent',
      label: 'Indent per level',
      type: 'number',
      default: 16,
      min: 8,
      max: 32,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'grouping.indentPerLevel',
      description: 'Logical spacing in pixels between successive levels.',
    },
    {
      kind: 'Method',
      name: 'setGroupBy(ids)',
      description: 'Updates the ordered list of grouping columns.',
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
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'treegrid');
    grid.setAttribute('aria-label', 'Nested order groups');
    target.append(grid);
    const levels = String(values.levels).split(',');
    const indent = Number(values.indent);
    const api = createGrid({
      rows,
      columns,
      getRowId: (row) => row.id,
      batching: 'sync',
      grouping: {
        groupBy: ['region', 'country'],
        indentPerLevel: indent,
      },
    });
    api.setGroupBy(levels);
    const groups = api.getGroupedRows();
    const indentPerLevel = api.getGroupingOptions().indentPerLevel ?? 16;
    api.dispose();
    const expanded =
      expansionByTarget.get(target) ?? new Map<string, boolean>();
    expansionByTarget.set(target, expanded);

    function addRow(label: string, depth: number): [HTMLElement, HTMLElement] {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-level', String(depth));
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.style.paddingInlineStart = `${(depth - 1) * indentPerLevel}px`;
      cell.textContent = label;
      row.append(cell);
      grid.append(row);
      return [row, cell];
    }
    function renderGroups(
      siblings: readonly GridRowGroup<(typeof rows)[number]>[],
      depth: number,
      parents: readonly (readonly [string, unknown])[],
    ) {
      siblings.forEach((group, index) => {
        const path = [
          ...parents,
          [levels[depth - 1] ?? '', group.key] as const,
        ];
        const key = JSON.stringify(path);
        const isExpanded = expanded.get(key) ?? depth === 1;
        const label = `${String(group.key)} (${group.childCount})`;
        const [row, cell] = addRow('', depth);
        row.setAttribute('aria-expanded', String(isExpanded));
        row.setAttribute('aria-setsize', String(siblings.length));
        row.setAttribute('aria-posinset', String(index + 1));
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.dataset.groupPath = key;
        function toggle(open: boolean) {
          expanded.set(key, open);
          grid.replaceChildren();
          renderGroups(groups, 1, []);
          Array.from(grid.querySelectorAll('button'))
            .find((element) => element.dataset.groupPath === key)
            ?.focus();
        }
        button.onclick = () => toggle(!isExpanded);
        button.onkeydown = (event) => {
          const rtl =
            doc.defaultView?.getComputedStyle(button).direction === 'rtl';
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            toggle(event.key === (rtl ? 'ArrowLeft' : 'ArrowRight'));
          }
        };
        cell.append(button);
        if (!isExpanded) return;
        if (group.children) renderGroups(group.children, depth + 1, path);
        else
          for (const order of group.rows)
            addRow(`Order ${order.id} · ${order.product}`, depth + 1);
      });
    }
    renderGroups(groups, 1, []);
  },
} satisfies Example;
