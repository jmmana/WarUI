import { computeGeometry, itemPixelRect } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, sampleItems, sel } from '../../lib/dashboard-demo.js';

const presets: Record<string, number | undefined> = { none: 0, sm: 8, md: 16, lg: 24 };

export default dashboardExample({
  featureId: 'DASH-A01-F02',
  title: 'Uniform cell spacing (gap)',
  description: 'One gap value separates adjacent items horizontally and vertically; the gap is removed from the width before columns are sized.',
  expectedBehavior:
    'Column width = (width - gap x (columns - 1)) / columns. An item spanning w columns includes the w - 1 gaps it spans. Outer edges have no gap unless padding is set.',
  controls: [num('gap', 'Gap (px)', 16, 0, 48), sel('preset', 'Spacing token (overrides gap)', ['custom', 'none', 'sm', 'md', 'lg'])],
  api: [{ kind: 'Option', name: 'gap', type: 'number', description: 'Space between items on both axes.' }],
  code: `const g = computeGeometry({ width: 960, columns: 12, gap: 16, rowHeight: 60 });
// column width = (960 - 16 * 11) / 12
// item width  = w * columnWidth + (w - 1) * gap
// item height = h * rowHeight + (h - 1) * gap`,
  render(target, v, doc) {
    const gap = presets[String(v.preset)] ?? Number(v.gap);
    const g = computeGeometry({ width: 960, columns: 12, gap, rowHeight: 60 });
    const first = itemPixelRect(g, { x: 0, y: 0, w: 2, h: 2 });
    target.append(
      geometryMap(doc, g, sampleItems, `Gap ${gap}px`),
      lines(doc, 'Metrics', [`Column width: ${g.columnWidths[0]?.toFixed(2)}px`, `A 2x2 item: ${first.width.toFixed(2)} x ${first.height}px`]),
    );
  },
});
