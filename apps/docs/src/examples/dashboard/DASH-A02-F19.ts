import { dashboardLifecycle } from '@warlockcode/warui-core';
import { dashboardExample, lines, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F19',
  title: 'Content Lifecycle Hooks',
  description:
    'mount, show, hide, resize and destroy hooks run once per transition.',
  expectedBehavior:
    'Out-of-order calls are ignored; destroy hides a visible panel first.',
  controls: [toggle('resize', 'Resize while visible', true)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardLifecycle',
      type: '(hooks) => { mount, show, hide, resize, destroy, log }',
      description: 'Lifecycle state machine.',
    },
  ],
  code: `const l = dashboardLifecycle({ show: () => start() }); l.mount(); l.show();`,
  render(target, v, doc) {
    const l = dashboardLifecycle({});
    l.show();
    l.mount();
    l.show();
    if (v.resize) l.resize();
    l.destroy();
    target.append(lines(doc, 'Hook order', l.log));
  },
});
