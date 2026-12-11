import { dashboardResizeNotifier } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F17',
  title: 'Panel Resize Notification for Hosted Content',
  description: 'Hosted content is told when its size changes.',
  expectedBehavior:
    'Notifications fire only when the rounded size really changed.',
  controls: [num('w', 'Width', 300, 100, 900)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardResizeNotifier',
      type: '(notify) => (id, w, h) => boolean',
      description: 'Deduplicating notifier.',
    },
  ],
  code: `const n = dashboardResizeNotifier(cb); n('a', 300, 200);`,
  render(target, v, doc) {
    const got: string[] = [];
    const n = dashboardResizeNotifier(
      (id, s) => void got.push(`${id} ${s.w}x${s.h}`),
    );
    n('a', Number(v.w), 200);
    n('a', Number(v.w), 200);
    target.append(lines(doc, 'Notifications', got));
  },
});
