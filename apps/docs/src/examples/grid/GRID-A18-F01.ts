import { createGrid, createPivotMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const pivot = createPivotMode(grid, {
  columns: [
    { id: 'region', enableRowGroup: true },
    { id: 'revenue', enableValue: true },
  ],
  pivot: { rowFields: ['region'], valueFields: [{ columnId: 'revenue' }] },
  onPivotModeChange: (e) => console.log(e),
});
pivot.setPivotEnabled(true);`;

const regions = [
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'Oceania',
  'South America',
];

export default {
  featureId: 'GRID-A18-F01',
  title: 'Pivot mode toggle',
  description:
    'Switch 5,000 orders between a flat view and revenue summarized by region.',
  expectedBehavior:
    'Pivot mode shows one row per region with a revenue sum. Turning it off restores the 5,000 flat rows. Each change logs one event.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setPivotEnabled',
      description: 'Turns pivot mode on or off.',
    },
    {
      kind: 'Method',
      name: 'isPivotEnabled',
      description: 'Reads the pivot mode state.',
    },
    {
      kind: 'Event',
      name: 'onPivotModeChange',
      description: 'Fires once per change with previous and enabled.',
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
    let seed = 5000;
    const rand = (n: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % n;
    };
    const rows = Array.from({ length: 5000 }, (_, i) => ({
      id: i + 1,
      region: regions[rand(regions.length)] as string,
      product: `Product ${1 + rand(20)}`,
      revenue: 10 + rand(990),
    }));
    type Line = Record<string, string | number>;
    const grid = createGrid<Line>({
      batching: 'sync',
      rows,
      getRowId: (r) => String(r.id),
      columns: [
        { id: 'id', field: 'id', header: 'Order' },
        { id: 'region', field: 'region', header: 'Region' },
        { id: 'product', field: 'product', header: 'Product' },
        { id: 'revenue', field: 'revenue', header: 'Revenue' },
      ],
    });
    const summary = createGrid<Line>({
      batching: 'sync',
      rows: [],
      getRowId: (r) => String(r.id),
      columns: [
        { id: 'label', field: 'label', header: 'Region' },
        { id: 'count', field: 'count', header: 'Orders' },
        { id: 'revenue', field: 'revenue', header: 'Revenue (sum)' },
      ],
    });
    const demo = mountGridDemo<Line>(target, {
      grid,
      label: 'Orders',
      height: 300,
      selection: 'none',
      editable: [],
    });
    let flatScroll = 0;
    const scroller = demo.view.gridElement;
    const toggle = demo.toggle('Pivot mode', false, (on) =>
      pivot.setPivotEnabled(on),
    );
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', 'false');
    demo.button('Reset to flat view', () => pivot.setPivotEnabled(false));
    const status = demo.output('Pivot announcement', '', 'Pivot status');
    const log = demo.log('Pivot event log', 'Events');
    const pivot = createPivotMode(grid, {
      columns: [
        { id: 'region', enableRowGroup: true, enablePivot: true },
        { id: 'revenue', enableValue: true },
      ],
      pivot: {
        rowFields: ['region'],
        valueFields: [{ columnId: 'revenue', aggregate: 'sum' }],
      },
      beforeToggle: () => {
        if (!pivot.isPivotEnabled()) flatScroll = scroller.scrollTop;
      },
      onPivotModeChange: (e) => {
        log.add(
          `onPivotModeChange: previous ${String(e.previous)}, enabled ${String(e.enabled)}`,
        );
        toggle.checked = e.enabled;
        toggle.setAttribute('aria-checked', String(e.enabled));
        if (e.enabled) {
          summary.setRows(
            pivot.getPivotRows().map((r) => ({
              id: r.label,
              label: r.label,
              count: r.count,
              revenue: Number(r.values.revenue ?? 0),
            })),
          );
        }
        demo.setGrid(e.enabled ? summary : grid);
        scroller.scrollTop = e.enabled ? 0 : flatScroll;
        status.value = pivot.getAnnouncement();
      },
    });
    status.value = pivot.getAnnouncement();
  },
} satisfies Example;
