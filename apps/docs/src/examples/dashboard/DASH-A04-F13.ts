import { dashboardKeepAspect } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F13',
  title: 'Aspect-ratio locking',
  description: 'A widget can lock its aspect ratio, either in pixels or in cells, so that width and height change together during a resize. Edge handles drive the other axis proportionally. This suits video, images and square gauges.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('w', 'width', 6, 1, 12), num('ratio', 'ratio', 2, 0.5, 4)],
  api: [{ kind: 'Function', name: 'dashboardKeepAspect', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardKeepAspect({ w: Number(v.w), h: 1 }, Number(v.ratio))`,
  render(target, v, doc) {
    const r = dashboardKeepAspect({ w: Number(v.w), h: 1 }, Number(v.ratio));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
