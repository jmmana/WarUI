import { computeGeometry, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, sel } from '../../lib/dashboard-demo.js';

const items: LayoutItem[] = [
  { id: 'nav', x: 0, y: 0, w: 1, h: 2 },
  { id: 'main', x: 1, y: 0, w: 1, h: 2 },
  { id: 'side', x: 2, y: 0, w: 1, h: 2 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F09',
  title: 'Mixed fixed and fractional tracks with width bounds',
  description: 'A 240px fixed track plus two fr tracks with a 180px minimum, inside a container of adjustable width.',
  expectedBehavior:
    'Fixed tracks keep their width while space allows. fr tracks respect min and max and leftover space is redistributed until stable. When space runs out, scroll keeps the minimums (content wider than the frame) and compress shrinks fr tracks below their minimum first.',
  controls: [num('width', 'Container width (px)', 760, 300, 960), sel('overflow', 'trackOverflow', ['compress', 'scroll']), num('min', 'Min of fr tracks (px)', 180, 0, 400)],
  api: [
    { kind: 'Option', name: 'columnTracks[].px / min / max', type: 'number', description: 'Fixed width and bounds per track.' },
    { kind: 'Option', name: 'trackOverflow', type: "'scroll' | 'compress'", description: 'What happens when the minimums do not fit.' },
  ],
  code: `sizeTracks(available, [{ px: 240 }, { fr: 1, min: 180 }, { fr: 1, min: 180 }], 'scroll');`,
  render(target, v, doc) {
    const min = Number(v.min);
    const overflow = v.overflow === 'scroll' ? 'scroll' : 'compress';
    const g = computeGeometry({
      width: Number(v.width),
      columnTracks: [{ px: 240 }, { fr: 1, min }, { fr: 1, min }],
      gap: 12,
      rowHeight: 60,
      trackOverflow: overflow,
    });
    const sum = g.columnWidths.reduce((a, b) => a + b, 0);
    target.append(
      geometryMap(doc, g, items, `Frame ${v.width}px, ${overflow}`, { overlay: true }),
      lines(doc, 'Result', [...g.columnWidths.map((w, i) => `Track ${i}: ${w.toFixed(1)}px`), `Sum of tracks: ${sum.toFixed(1)}px (scrollWidth ${g.contentWidth.toFixed(1)}px)`]),
    );
  },
});
