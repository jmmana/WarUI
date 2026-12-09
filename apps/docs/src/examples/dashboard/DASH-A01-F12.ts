import { computeGeometry, rowsForContentHeight } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F12',
  title: 'Auto-sized rows (content-driven item height)',
  description: 'An autoHeight item takes the smallest number of rows that fits its content height.',
  expectedBehavior: 'More content raises h only once it exceeds the current rows. Less content shrinks h but never below minH. Content above maxH scrolls inside the item.',
  controls: [num('content', 'Content height (px)', 150, 0, 600), toggle('autoHeight', 'autoHeight', true), num('minH', 'minH', 1, 1, 6), num('maxH', 'maxH', 8, 1, 12)],
  api: [
    { kind: 'Field', name: 'item.autoHeight', type: 'boolean', description: 'Derives h from measured content.' },
    { kind: 'Function', name: 'rowsForContentHeight', type: '(geometry, contentHeight, limits) => number', description: 'Smallest row count that fits.' },
    { kind: 'Event', name: 'itemMeasured', type: '{ id, contentHeight, h }', description: 'Fires after a measurement.' },
  ],
  code: `const h = rowsForContentHeight(geometry, contentHeight, { minH, maxH });
// measure with ResizeObserver; ignore the resize caused by the engine's own h change`,
  render(target, v, doc) {
    const g = computeGeometry({ width: 960, columns: 12, gap: 8, rowHeight: 40 });
    const limits = { minH: Number(v.minH), maxH: Number(v.maxH) };
    const h = v.autoHeight ? rowsForContentHeight(g, Number(v.content), limits) : 2;
    const below = { id: 'below', x: 0, y: h, w: 6, h: 1 };
    target.append(
      geometryMap(doc, g, [{ id: 'text', x: 0, y: 0, w: 6, h }, below], `Item h = ${h}`),
      lines(doc, 'itemMeasured', [JSON.stringify({ id: 'text', contentHeight: Number(v.content), h })]),
    );
  },
});
