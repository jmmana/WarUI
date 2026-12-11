import { dashboardBodyOverflow } from '@warlockcode/warui-core';
import { dashboardExample, sel, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F08',
  title: 'Body Slot and Overflow Behaviour',
  description: 'Body overflow policy: scroll, hidden, visible or auto.',
  expectedBehavior: 'Unknown values fall back to scroll.',
  controls: [
    sel('overflow', 'Overflow', [
      'scroll',
      'hidden',
      'visible',
      'auto',
      'bogus',
    ]),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardBodyOverflow',
      type: '(value) => DashboardOverflow',
      description: 'Normalizes the overflow policy.',
    },
  ],
  code: `dashboardBodyOverflow('hidden'); // 'hidden'`,
  render(target, v, doc) {
    target.append(
      statusLine(doc, `policy: ${dashboardBodyOverflow(String(v.overflow))}`),
    );
  },
});
