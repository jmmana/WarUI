import { dashboardPanelAria } from '@warlockcode/warui-core';
import { dashboardExample, pre, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F22',
  title: 'Panel Metadata, Custom Data and ARIA Overrides',
  description: 'Panels carry metadata and accept ARIA overrides.',
  expectedBehavior:
    'role defaults to region and the label to the title or id; overrides win.',
  controls: [toggle('override', 'Override role', false)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardPanelAria',
      type: '(def) => Record<string,string>',
      description: 'Resolved ARIA attributes.',
    },
  ],
  code: `dashboardPanelAria({ id: 'a', title: 'Revenue', aria: { role: 'group' } });`,
  render(target, v, doc) {
    target.append(
      pre(
        doc,
        'ARIA',
        JSON.stringify(
          dashboardPanelAria({
            id: 'a',
            title: 'Revenue',
            meta: { owner: 'ops' },
            aria: v.override ? { role: 'group' } : {},
          }),
        ),
      ),
    );
  },
});
