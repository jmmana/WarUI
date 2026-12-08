import { createGrid, type GridRowGroup } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
interface Line {
  id: string;
  label: string;
  depth: number;
  group: boolean;
  expanded: boolean;
  size: number;
  position: number;
}

export default {
  featureId: 'GRID-A16-F02',
  title: 'Nest groups across columns',
  description: 'Explore ordered grouping levels and their rolled-up counts.',
  expectedBehavior:
    'Reorder or add grouping levels and adjust indentation. Use the arrow keys on a group to reveal or collapse its children.',
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let levels = ['region', 'country'];
    let indent = 16;
    let groups: readonly GridRowGroup<(typeof rows)[number]>[] = [];
    let indentPerLevel = 16;
    const expanded = new Map<string, boolean>();

    const compute = () => {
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
      groups = api.getGroupedRows();
      indentPerLevel = api.getGroupingOptions().indentPerLevel ?? 16;
      api.dispose();
    };

    const flatten = (): Line[] => {
      const out: Line[] = [];
      const walk = (
        siblings: readonly GridRowGroup<(typeof rows)[number]>[],
        depth: number,
        parents: readonly (readonly [string, unknown])[],
      ) => {
        siblings.forEach((group, index) => {
          const path = [
            ...parents,
            [levels[depth - 1] ?? '', group.key] as const,
          ];
          const key = JSON.stringify(path);
          const isExpanded = expanded.get(key) ?? depth === 1;
          out.push({
            id: key,
            label: `${String(group.key)} (${group.childCount})`,
            depth,
            group: true,
            expanded: isExpanded,
            size: siblings.length,
            position: index + 1,
          });
          if (!isExpanded) return;
          if (group.children) walk(group.children, depth + 1, path);
          else
            for (const order of group.rows)
              out.push({
                id: `${key}/${order.id}`,
                label: `Order ${order.id} \u00b7 ${order.product}`,
                depth: depth + 1,
                group: false,
                expanded: false,
                size: 0,
                position: 0,
              });
        });
      };
      walk(groups, 1, []);
      return out;
    };

    const display = createGrid<Line>({
      batching: 'sync',
      getRowId: (row) => row.id,
      rows: [],
      columns: [{ id: 'label', field: 'label', header: 'Group', width: 380 }],
    });
    const demo = mountGridDemo<Line>(target, {
      grid: display,
      label: 'Nested order groups',
      height: 320,
      selection: 'single',
      editable: [],
      renderCell(cell, row) {
        const owner = cell.parentElement;
        const line = cell.closest('[role=row]');
        line?.setAttribute('aria-level', String(row.depth));
        if (owner)
          owner.style.paddingInlineStart = `${(row.depth - 1) * indentPerLevel}px`;
        if (!row.group) {
          for (const name of ['aria-expanded', 'aria-setsize', 'aria-posinset'])
            line?.removeAttribute(name);
          cell.textContent = row.label;
          return true;
        }
        line?.setAttribute('aria-expanded', String(row.expanded));
        line?.setAttribute('aria-setsize', String(row.size));
        line?.setAttribute('aria-posinset', String(row.position));
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wgd-btn';
        button.textContent = row.label;
        button.dataset.groupPath = row.id;
        const toggle = (open: boolean) => {
          expanded.set(row.id, open);
          update();
          demo.view.gridElement
            .querySelectorAll<HTMLElement>('[data-group-path]')
            .forEach((element) => {
              if (element.dataset.groupPath === row.id) element.focus();
            });
        };
        button.onclick = () => toggle(!row.expanded);
        button.onkeydown = (event) => {
          const rtl =
            doc.defaultView?.getComputedStyle(button).direction === 'rtl';
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            event.stopPropagation();
            toggle(event.key === (rtl ? 'ArrowLeft' : 'ArrowRight'));
          }
        };
        cell.append(button);
        return true;
      },
    });
    demo.view.gridElement.setAttribute('role', 'treegrid');
    function update() {
      display.setRows(flatten());
      demo.refresh();
    }
    demo.select(
      'Grouping order',
      choices.map((choice) => [choice.value, choice.label] as const),
      (value) => {
        levels = value.split(',');
        compute();
        update();
      },
      'region,country',
    );
    const indentInput = demo.input(
      'Indent per level',
      { type: 'number', min: '8', max: '32' },
      (text) => {
        indent = Number(text) || 16;
        compute();
        update();
      },
    );
    indentInput.value = String(indent);
    compute();
    update();
  },
} satisfies Example;
