import { dashboardNormalizeDefinitions } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F04',
  title: 'Auto-Placement When Position Is Omitted',
  description: 'Definitions without x and y are placed at the first free slot.',
  expectedBehavior:
    'Explicit panels keep their position; the rest fill the first free area in reading order.',
  controls: [
    num('columns', 'Columns', 12, 4, 24),
    num('width', 'Auto width', 5, 1, 12),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNormalizeDefinitions',
      type: '(defs, { columns })',
      description: 'Auto-places panels without position.',
    },
  ],
  code: `dashboardNormalizeDefinitions([{ id: 'fixed', x: 0, y: 0, w: 6, h: 2 }, { id: 'auto', w: 6, h: 1 }], { columns: 12 });`,
  render(target, v, doc) {
    const r = dashboardNormalizeDefinitions(
      [
        { id: 'fixed', x: 0, y: 0, w: 6, h: 2 },
        { id: 'auto1', w: Number(v.width), h: 1 },
        { id: 'auto2', w: Number(v.width), h: 1 },
      ],
      { columns: Number(v.columns) },
    );
    target.append(
      lines(
        doc,
        'Placement',
        r.panels.map((p) => `${p.id}: ${p.x},${p.y} ${p.w}x${p.h}`),
      ),
    );
  },
});
