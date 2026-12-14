import { computeGeometry, deriveHeightForAspect, type AspectRounding } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F11',
  title: 'Per-item aspect ratio lock',
  description: 'An item with an aspect ratio derives h from its pixel width, rounded to whole rows.',
  expectedBehavior: 'Changing w recomputes h as the row count whose pixel height best matches width / ratio under the rounding mode, respecting minH and maxH and accounting for gapY.',
  controls: [num('w', 'Width (columns)', 6, 1, 12), sel('ratio', 'aspectRatio', ['16:9', '4:3', '1:1', '3:4']), sel('rounding', 'aspectRounding', ['nearest', 'up', 'down']), num('maxH', 'maxH', 8, 1, 12)],
  api: [
    { kind: 'Field', name: 'item.aspectRatio', type: "number | 'W:H'", description: 'Locks h to the width.' },
    { kind: 'Option', name: 'aspectRounding', type: "'nearest' | 'up' | 'down'", description: 'Rounding of the derived row count.' },
  ],
  code: `deriveHeightForAspect(geometry, { x: 0, w: 6 }, '16:9', 'nearest', { minH: 1, maxH: 8 });`,
  render(target, v, doc) {
    const g = computeGeometry({ width: 960, columns: 12, gap: 12, rowHeight: 40 });
    const w = Number(v.w);
    const rounding = (['nearest', 'up', 'down'] as const).find((r) => r === v.rounding) as AspectRounding;
    const h = deriveHeightForAspect(g, { x: 0, w }, String(v.ratio), rounding, { maxH: Number(v.maxH) });
    target.append(
      geometryMap(doc, g, [{ id: 'media', x: 0, y: 0, w, h }, { id: 'square', x: Math.min(w, 11), y: 0, w: 1, h: deriveHeightForAspect(g, { x: Math.min(w, 11), w: 1 }, '1:1') }], `${v.ratio} item: ${w} x ${h}`),
      lines(doc, 'Derived', [`h = ${h} rows`]),
    );
  },
});
