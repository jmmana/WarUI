import type { Example } from '../../lib/examples.js';
import { renderDashboard } from '../../lib/dashboard-demo.js';

const source = `import { createDashboardGrid } from '@warlockcode/warui-core';

const grid = createDashboardGrid({
  columns: 12,
  rowHeight: 80,
  containerWidth: 1200,
  items: [
    { id: 'a', x: 0, y: 0, w: 6, h: 2 },
    { id: 'b', x: 6, y: 0, w: 6, h: 2 },
    { id: 'c', x: 0, y: 2, w: 4, h: 3 },
    { id: 'd', x: 4, y: 2, w: 4, h: 3 },
  ],
});
grid.onLayoutChange((layout) => console.log(layout.columnWidth, layout.height));
grid.set({ columns: 6 });`;

export default {
  featureId: 'DASH-A01-F01',
  title: 'Dashboard grid: column count and row height',
  description:
    'A fixed number of equal-width columns and a uniform row height. Items use integer x, y, w and h grid units.',
  expectedBehavior:
    'Changing columns recomputes column width as container width divided by columns. Items keep their coordinates and are clamped to fit. Changing rowHeight scales item heights linearly, and the container height equals the lowest item bottom.',
  status: 'experimental',
  controls: [
    { name: 'columns', label: 'Columns', type: 'number', default: 12, min: 1, max: 24 },
    { name: 'rowHeight', label: 'Row height (px)', type: 'number', default: 80, min: 20, max: 200 },
    { name: 'guides', label: 'Show column guides', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createDashboardGrid',
      description: 'Creates a dashboard grid. Defaults: columns 12, rowHeight 100.',
      type: '(options?: DashboardGridOptions) => DashboardGridApi',
    },
    {
      kind: 'Function',
      name: 'resolveDashboardLayout',
      description: 'Deterministically resolves a layout from inputs without state.',
      type: '(input: DashboardLayoutInput, hooks?: DashboardLayoutHooks) => DashboardLayout',
    },
    {
      kind: 'Option',
      name: 'columns',
      description: 'Number of equal-width columns. Floored; values below 1 are clamped to 1 with a warning.',
      type: 'number',
    },
    {
      kind: 'Option',
      name: 'rowHeight',
      description: 'Uniform row height in pixels.',
      type: 'number',
    },
    {
      kind: 'Option',
      name: 'items',
      description: 'Items with a unique id and integer x, y, w, h. Duplicate ids warn in development builds. Items are returned in reading order (y, then x).',
      type: 'readonly DashboardItem[]',
    },
    {
      kind: 'Event',
      name: 'layoutChange',
      description: 'Emitted once per change through onLayoutChange.',
      type: '(layout: DashboardLayout) => void',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    renderDashboard(target, {
      columns: Number(values.columns),
      rowHeight: Number(values.rowHeight),
      guides: Boolean(values.guides),
      items: [
        { id: 'A', x: 0, y: 0, w: 6, h: 2 },
        { id: 'B', x: 6, y: 0, w: 6, h: 2 },
        { id: 'C', x: 0, y: 2, w: 4, h: 3 },
        { id: 'D', x: 4, y: 2, w: 4, h: 3 },
      ],
    });
  },
} satisfies Example;