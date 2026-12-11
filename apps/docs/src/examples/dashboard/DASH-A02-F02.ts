import { dashboardNormalizeDefinitions } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F02',
  title: 'Programmatic Panel Definitions via Options',
  description: 'Panels supplied as an array of definition objects.',
  expectedBehavior:
    'The array is normalized into placed panels; unspecified sizes default to 1x1 and every panel gets a position.',
  controls: [
    num('columns', 'Columns', 12, 2, 24),
    num('count', 'Panels', 4, 1, 8),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNormalizeDefinitions',
      type: '(defs, { columns }) => { panels, issues }',
      description: 'Places and validates definitions.',
    },
  ],
  code: `dashboardNormalizeDefinitions([{ id: 'a', w: 4, h: 2 }, { id: 'b', w: 4, h: 1 }], { columns: 12 });`,
  render(target, v, doc) {
    const defs = Array.from({ length: Number(v.count) }, (_, i) => ({
      id: `p${i + 1}`,
      w: 4,
      h: 1 + (i % 2),
    }));
    const r = dashboardNormalizeDefinitions(defs, {
      columns: Number(v.columns),
    });
    target.append(
      lines(
        doc,
        'Placed panels',
        r.panels.map((p) => `${p.id}: ${p.x},${p.y} ${p.w}x${p.h}`),
      ),
    );
  },
});
