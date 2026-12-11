import { dashboardHeaderModel } from '@warlockcode/warui-core';
import {
  dashboardExample,
  pre,
  sel,
  toggle,
} from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F06',
  title: 'Header Slot: Title, Icon and Subtitle',
  description:
    'The header shows title, icon and subtitle and hides when all are empty.',
  expectedBehavior:
    'A panel without title, icon and subtitle has no visible header.',
  controls: [
    sel('title', 'Title', ['Revenue', '']),
    toggle('icon', 'Icon', true),
    toggle('subtitle', 'Subtitle'),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardHeaderModel',
      type: '(def) => { visible, title, icon, subtitle }',
      description: 'Header model for a panel.',
    },
  ],
  code: `dashboardHeaderModel({ id: 'a', title: 'Revenue', icon: 'chart' });`,
  render(target, v, doc) {
    const h = dashboardHeaderModel({
      id: 'a',
      title: String(v.title),
      icon: v.icon ? 'chart' : '',
      subtitle: v.subtitle ? 'Last 30 days' : '',
    });
    target.append(pre(doc, 'Header model', JSON.stringify(h)));
  },
});
