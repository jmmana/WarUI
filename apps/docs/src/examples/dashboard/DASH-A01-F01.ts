import {
  createDashboardLayout,
  type DashboardItem,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { dashboardView, slider, toggle } from '../../lib/dashboard-demo.js';

const items: DashboardItem[] = [
  { id: 'a', x: 0, y: 0, w: 6, h: 2 },
  { id: 'b', x: 6, y: 0, w: 6, h: 2 },
  { id: 'c', x: 0, y: 2, w: 4, h: 3 },
  { id: 'd', x: 4, y: 2, w: 4, h: 3 },
];

const source = `import { createDashboardLayout } from '@warlockcode/warui-core';

const layout = createDashboardLayout({
  columns: 12,
  rowHeight: 80,
  items: [
    { id: 'a', x: 0, y: 0, w: 6, h: 2 },
    { id: 'b', x: 6, y: 0, w: 6, h: 2 },
    { id: 'c', x: 0, y: 2, w: 4, h: 3 },
    { id: 'd', x: 4, y: 2, w: 4, h: 3 },
  ],
});
layout.on('layoutChange', (change) => console.log(change.changed));
layout.update({ columns: 8 });
const { columnWidth, height, items } = layout.resolve(1200);
`;

export default {
  featureId: 'DASH-A01-F01',
  title: 'Basic grid definition: column count and row height',
  description:
    'Place widgets with integer x, y, w and h values on a fixed number of equal-width columns with a uniform row height.',
  expectedBehavior:
    'Changing columns recomputes the column width as container width divided by columns. Items that no longer fit are normalized. Changing rowHeight scales item heights linearly and the container height follows the lowest item bottom. Each change emits one layoutChange event.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDashboardLayout',
      description: 'Creates a layout model from columns, rowHeight and items.',
      type: '(options?: DashboardLayoutOptions) => DashboardLayoutModel',
    },
    {
      kind: 'Field',
      name: 'columns',
      description:
        'Number of equal-width columns. Defaults to 12. Floored and clamped to at least 1 with a warning.',
      type: 'number',
    },
    {
      kind: 'Field',
      name: 'rowHeight',
      description: 'Uniform row height in pixels. Defaults to 100.',
      type: 'number',
    },
    {
      kind: 'Field',
      name: 'items',
      description:
        'Items with a unique id and integer x, y, w and h grid units. Duplicate ids warn in development builds.',
      type: 'readonly DashboardItem[]',
    },
    {
      kind: 'Method',
      name: 'on',
      description:
        'Subscribes to layoutChange, emitted once per effective change.',
      type: "(event: 'layoutChange', listener: (change: DashboardLayoutChange) => void) => () => void",
    },
    {
      kind: 'Method',
      name: 'resolve',
      description:
        'Returns column width, container height and items with pixel rectangles in reading order.',
      type: '(containerWidth: number) => ResolvedDashboardLayout',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const model = createDashboardLayout({ columns: 12, rowHeight: 80, items });
    const view = dashboardView(doc, model, 'Analytics dashboard');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Layout events');
    let events = 0;
    model.on('layoutChange', () => {
      events++;
      status.value = `layoutChange events: ${events}`;
    });
    target.append(
      slider(doc, 'Columns', 1, 24, 12, (columns) => model.update({ columns }))
        .element,
      slider(doc, 'Row height', 20, 200, 80, (rowHeight) =>
        model.update({ rowHeight }),
      ).element,
      toggle(doc, 'Show column guides', false, (checked) =>
        view.setGuides(checked),
      ).element,
      status,
      view.container,
    );
    view.paint();
  },
} satisfies Example;