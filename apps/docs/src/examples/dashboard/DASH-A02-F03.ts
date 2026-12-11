import { dashboardNormalizeDefinitions } from '@warlockcode/warui-core';
import { dashboardExample, lines, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F03',
  title: 'Panel Identity, Lookup and Duplicate-ID Handling',
  description:
    'Panels are addressable by id; duplicates are renamed, rejected or ignored.',
  expectedBehavior:
    'rename appends -2, -3; reject and first-wins keep only the first definition. Each case adds a duplicate-id issue.',
  controls: [sel('mode', 'Duplicates', ['rename', 'reject', 'first-wins'])],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNormalizeDefinitions',
      type: '(defs, { duplicates })',
      description: 'Resolves duplicate ids.',
    },
    {
      kind: 'Function',
      name: 'dashboardPanelOps',
      type: '(defs) => { find }',
      description: 'Looks a panel up by id.',
    },
  ],
  code: `dashboardNormalizeDefinitions([{ id: 'a' }, { id: 'a' }], { columns: 12, duplicates: 'rename' });`,
  render(target, v, doc) {
    const m =
      v.mode === 'reject' || v.mode === 'first-wins' ? v.mode : 'rename';
    const r = dashboardNormalizeDefinitions(
      [{ id: 'a' }, { id: 'a' }, { id: 'a' }],
      { columns: 12, duplicates: m },
    );
    target.append(
      lines(
        doc,
        'Ids',
        r.panels.map((p) => p.id),
      ),
      lines(
        doc,
        'Issues',
        r.issues.map((i) => i.message),
      ),
    );
  },
});
