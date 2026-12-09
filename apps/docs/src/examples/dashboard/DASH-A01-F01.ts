import { computeGeometry, containerHeight } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, toggle } from '../../lib/dashboard-demo.js';

const items = [
  { id: 'A', x: 0, y: 0, w: 6, h: 2 },
  { id: 'B', x: 6, y: 0, w: 6, h: 2 },
  { id: 'C', x: 0, y: 2, w: 4, h: 3 },
  { id: 'D', x: 4, y: 2, w: 4, h: 3 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F01',
  title: 'Basic grid definition: column count and row height',
  description: 'A fixed number of equal columns and a uniform row height define the integer grid every item is placed on.',
  expectedBehavior:
    'Column width is container width divided by columns. An item of h rows is h x rowHeight tall. The container height is the lowest item bottom. Items that no longer fit after reducing columns are normalized.',
  controls: [num('columns', 'Columns', 12, 1, 24), num('rowHeight', 'Row height (px)', 80, 20, 200), toggle('guides', 'Show column guides', true)],
  api: [
    { kind: 'Option', name: 'columns', type: 'number', description: 'Number of equal columns.' },
    { kind: 'Option', name: 'rowHeight', type: 'number', description: 'Row height in pixels.' },
    { kind: 'Function', name: 'computeGeometry', type: '(options) => GridGeometry', description: 'Pixel geometry of the grid.' },
  ],
  code: `const g = computeGeometry({ width: 960, columns: 12, rowHeight: 80 });
g.columnWidths[0]; // 80 (960 / 12)
itemPixelRect(g, { x: 0, y: 0, w: 6, h: 2 }); // { left: 0, top: 0, width: 480, height: 160 }
containerHeight(g, items); // lowest bottom x rowHeight`,
  render(target, v, doc) {
    const columns = Number(v.columns);
    const g = computeGeometry({ width: 960, columns, rowHeight: Number(v.rowHeight) });
    const fitted = items.map((i) => {
      const w = Math.min(i.w, columns);
      return { ...i, w, x: Math.min(i.x, columns - w) };
    });
    target.append(
      geometryMap(doc, g, fitted, `${columns} columns, row height ${g.rowHeight}px`, { overlay: Boolean(v.guides) }),
      lines(doc, 'Metrics', [`Column width: ${g.columnWidths[0]?.toFixed(2)}px`, `Container height: ${containerHeight(g, fitted)}px`]),
    );
  },
});
