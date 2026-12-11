import { dashboardMirrorDelta } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F24',
  title: 'Right-to-Left Dragging',
  description: 'P2` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [toggle('rtl', 'rtl', true), num('dx', 'dx', 40, -200, 200)],
  api: [{ kind: 'Function', name: 'dashboardMirrorDelta', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardMirrorDelta(Number(v.dx), Boolean(v.rtl))`,
  render(target, v, doc) {
    const r = dashboardMirrorDelta(Number(v.dx), Boolean(v.rtl));
    target.append(statusLine(doc, `logical dx ${r}`));
  },
});
