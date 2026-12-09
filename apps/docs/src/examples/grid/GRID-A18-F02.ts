import { createGrid, createPivotRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { markTreeRow, positionOf } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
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
    let fields = 'region,country';
    let display: 'singleColumn' | 'multipleColumns' = 'singleColumn';
    let depth = 1;
    const build = () =>
      createPivotRows(grid, {
        columns: [
          { id: 'region', enableRowGroup: true },
          { id: 'country', enableRowGroup: true },
          { id: 'category', enableRowGroup: true },
          { id: 'revenue', enableValue: true },
        ],
        pivot: {
          rows: presets[fields] ?? ['region'],
          valueFields: [{ columnId: 'revenue' }],
          rowGroupDisplay: display,
          defaultExpandedDepth: depth,
        },
        onPivotRowsChange: () => draw(),
      });
    let pivot = build();
    type Node = ReturnType<typeof pivot.getPivotRowNodes>[number] & {
      id: string;
    };
    const nodes = (): Node[] =>
      pivot.getPivotRowNodes().map((n) => ({ ...n, id: n.key }));
    const view = () =>
      createGrid<Node>({
        batching: 'sync',
        rows: nodes(),
        getRowId: (n) => n.id,
        columns: pivot.getPivotRowColumns().map((c) => ({
          id: c.id,
          header: c.header,
          width: 180,
          valueGetter: (n: Node) =>
            c.id === 'group'
              ? n.label
              : c.id.startsWith('level:')
                ? pivot.rows[n.level - 1] === c.id.slice(6)
                  ? n.label
                  : ''
                : (n.values[c.id] ?? ''),
        })),
      });
    let shown = view();
    const demo = mountGridDemo<Node>(target, {
      grid: shown,
      label: 'Revenue pivot',
      height: 340,
      selection: 'none',
      editable: [],
      renderCell: (host, n, columnId) => {
        markTreeRow(host, {
          'aria-level': n.level,
          'aria-setsize': n.setSize,
          'aria-posinset': n.posInSet,
          'aria-expanded': n.hasChildren ? n.expanded : undefined,
        });
        host.style.paddingInlineStart =
          columnId === 'group' ? `${Math.min(n.level - 1, 4) * 16}px` : '';
        return false;
      },
    });
    const element = demo.view.gridElement;
    element.setAttribute('role', 'treegrid');
    function draw() {
      shown.setRows(nodes());
      demo.refresh();
    }
    const rebuild = () => {
      pivot.dispose();
      pivot = build();
      shown = view();
      demo.setGrid(shown);
    };
    element.addEventListener(
      'keydown',
      (event) => {
        const at = positionOf(event.target);
        const node = at && shown.getVisibleRows()[at.rowIndex];
        if (!at || !node) return;
        const result = pivot.handleKey(event.key, node.key);
        if (!result.handled) return;
        event.preventDefault();
        event.stopPropagation();
        draw();
        const index = shown
          .getVisibleRows()
          .findIndex((n) => n.key === (result.focusKey ?? node.key));
        element
          .querySelector<HTMLElement>(
            `[data-row="${index}"] [data-col="${at.columnIndex}"]`,
          )
          ?.focus();
      },
      true,
    );
    demo.button('Expand all', () => {
      pivot.expandAllPivotRows();
      draw();
    });
    demo.button('Collapse all', () => {
      pivot.collapseAllPivotRows();
      draw();
    });
    demo.select(
      'Row fields',
      [
        ['region,country', 'Region, Country'],
        ['country,region', 'Country, Region'],
        ['region', 'Region'],
        ['region,country,category', 'Region, Country, Category'],
      ],
      (value) => {
        fields = value;
        rebuild();
      },
    );
    demo.select(
      'Group display',
      [
        ['singleColumn', 'Single tree column'],
        ['multipleColumns', 'One column per level'],
      ],
      (value) => {
        display =
          value === 'multipleColumns' ? 'multipleColumns' : 'singleColumn';
        rebuild();
      },
    );
    demo.input(
      'Default expanded depth',
      { type: 'number', min: '0', max: '3', value: '1' },
      (value) => {
        depth = Math.max(0, Math.min(3, Math.trunc(Number(value) || 0)));
        rebuild();
      },
    );
  },
} satisfies Example;
