import { dashboardCreateResizeNotifier } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F23',
  title: 'Content resize notifications',
  description: 'Widget content is notified of its new size through a throttled callback and a CSS container context, so charts and tables can re-layout correctly. Notifications can be configured to fire live or only on release.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('w', 'width', 3, 1, 8)],
  api: [{ kind: 'Function', name: 'dashboardCreateResizeNotifier', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `(() => { const seen: number[] = []; const n = dashboardCreateResizeNotifier((s) => seen.push(s.w)); n({ w: 3, h: 2 }); n({ w: Number(v.w), h: 2 }); return seen; })()`,
  render(target, v, doc) {
    const r = (() => { const seen: number[] = []; const n = dashboardCreateResizeNotifier((s) => seen.push(s.w)); n({ w: 3, h: 2 }); n({ w: Number(v.w), h: 2 }); return seen; })();
    target.append(statusLine(doc, `notified widths ${r.join()}`));
  },
});
