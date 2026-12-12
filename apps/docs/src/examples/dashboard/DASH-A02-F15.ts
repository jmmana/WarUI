import { dashboardRefresher } from '@warlockcode/warui-core';
import { dashboardExample, num, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F15',
  title: 'Content Refresh and Auto-Refresh Interval',
  description: 'Content refreshes on demand or on an interval.',
  expectedBehavior: 'Overlapping refreshes are skipped; stop clears the timer.',
  controls: [num('interval', 'Interval ms', 1000, 0, 60000)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardRefresher',
      type: '(refresh, ms, timers) => { start, stop, now }',
      description: 'Refresh scheduler.',
    },
  ],
  code: `const r = dashboardRefresher(refresh, 5000, { setInterval, clearInterval }); r.start();`,
  render(target, v, doc) {
    let ticks = 0;
    let fire: (() => void) | undefined;
    const r = dashboardRefresher(() => void ticks++, Number(v.interval), {
      setInterval: (f) => ((fire = f), 1),
      clearInterval: () => undefined,
    });
    r.start();
    fire?.();
    target.append(statusLine(doc, `active: ${r.active}, refreshes: ${ticks}`));
    r.stop();
  },
});
