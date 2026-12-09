import { computeGeometry } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, sampleItems, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F03',
  title: 'Independent horizontal and vertical gutters',
  description: 'gapX and gapY override the uniform gap, so rows can be dense while columns breathe, or the reverse.',
  expectedBehavior: 'Widths use gapX only and heights use gapY only. With the link toggle on, gapY mirrors gapX. If only gap is set both axes use it.',
  controls: [num('gapX', 'Gap X (px)', 24, 0, 48), num('gapY', 'Gap Y (px)', 4, 0, 48), toggle('link', 'Link gutters')],
  api: [
    { kind: 'Option', name: 'gapX', type: 'number', description: 'Horizontal gutter. Wins over gap.' },
    { kind: 'Option', name: 'gapY', type: 'number', description: 'Vertical gutter. Wins over gap.' },
    { kind: 'Option', name: 'gap', type: 'number', description: 'Fallback for both axes.' },
  ],
  code: `resolveGap({ gap: 8, gapX: 24 }); // { x: 24, y: 8 }
computeGeometry({ width: 960, columns: 12, gapX: 24, gapY: 4, rowHeight: 40 });`,
  render(target, v, doc) {
    const gapX = Number(v.gapX);
    const gapY = v.link ? gapX : Number(v.gapY);
    const g = computeGeometry({ width: 960, columns: 12, gapX, gapY, rowHeight: 40 });
    target.append(
      geometryMap(doc, g, sampleItems, `gapX ${gapX}px, gapY ${gapY}px`),
      lines(doc, 'Metrics', [`Column width: ${g.columnWidths[0]?.toFixed(2)}px`, `Row stride: ${g.rowHeight + g.gapY}px`]),
    );
  },
});
