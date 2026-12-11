import { dashboardResizeTo } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F21',
  title: 'Programmatic resize API',
  description: 'The resizeWidget(id, size, options) method applies a size change through the same pipeline as user interaction: constraints, collision strategy and events. It returns the committed result or a rejection reason. A dry-run option allows validating a size first.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('w', 'width', 6, 1, 12)],
  api: [{ kind: 'Function', name: 'dashboardResizeTo', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeTo({ x: 8, y: 0, w: 2, h: 2 }, { w: Number(v.w), h: 2 }, { columns: 12 })`,
  render(target, v, doc) {
    const r = dashboardResizeTo({ x: 8, y: 0, w: 2, h: 2 }, { w: Number(v.w), h: 2 }, { columns: 12 });
    target.append(statusLine(doc, `ok ${r.ok}, ${JSON.stringify(r.rect)}`));
  },
});
