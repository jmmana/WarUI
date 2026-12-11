import { dashboardNormalizeDefinitions } from '@warlockcode/warui-core';
import { dashboardExample, lines, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F24',
  title: 'Definition Validation and Normalization Report',
  description: 'Definitions are validated and a report lists every correction.',
  expectedBehavior: 'Each issue has an id, a code and a message.',
  controls: [toggle('bad', 'Include invalid', true)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNormalizeDefinitions',
      type: '(defs, options) => { panels, issues }',
      description: 'Validation report.',
    },
  ],
  code: `const { issues } = dashboardNormalizeDefinitions(defs, { columns: 12 });`,
  render(target, v, doc) {
    const defs = v.bad
      ? [
          { id: 'a', w: 30 },
          { id: 'a' },
          { id: '' },
          { id: 'c', x: 20, y: 0, w: 2, h: 1 },
        ]
      : [{ id: 'a' }];
    const r = dashboardNormalizeDefinitions(defs, { columns: 12 });
    target.append(
      lines(
        doc,
        'Issues',
        r.issues.map((i) => `${i.code}: ${i.message}`),
      ),
    );
  },
});
