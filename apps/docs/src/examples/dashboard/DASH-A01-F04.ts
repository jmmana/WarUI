import { computeGeometry, containerHeight } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, sampleItems, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F04',
  title: 'Container padding (outer gutters)',
  description: 'Padding separates the outermost items from the container edge and is excluded from the space columns share.',
  expectedBehavior:
    'Available width = width - left - right. Item x=0 sits at padding.left (padding.right when mirrored for RTL). Container height includes top and bottom padding. A number applies to all sides.',
  controls: [num('all', 'Padding (px)', 20, 0, 60), num('left', 'Extra left (px)', 0, 0, 60), toggle('rtl', 'Mirror for RTL')],
  api: [{ kind: 'Option', name: 'padding', type: 'number | [v, h] | [t, r, b, l] | { top, right, bottom, left }', description: 'Outer padding shorthand.' }],
  code: `resolvePadding(20); // all sides
resolvePadding([8, 16]); // vertical, horizontal
computeGeometry({ width: 960, columns: 12, padding: { top: 20, left: 40 }, rtl: false });`,
  render(target, v, doc) {
    const all = Number(v.all);
    const g = computeGeometry({
      width: 960,
      columns: 12,
      gap: 12,
      rowHeight: 50,
      padding: { top: all, right: all, bottom: all, left: all + Number(v.left) },
      rtl: Boolean(v.rtl),
    });
    target.append(
      geometryMap(doc, g, sampleItems, 'Padded grid', { overlay: true }),
      lines(doc, 'Metrics', [`Column width: ${g.columnWidths[0]?.toFixed(2)}px`, `Container height: ${containerHeight(g, sampleItems)}px`, `Item x=0 offset: ${g.columnOffsets[Boolean(v.rtl) ? 11 : 0]?.toFixed(2)}px`]),
    );
  },
});
