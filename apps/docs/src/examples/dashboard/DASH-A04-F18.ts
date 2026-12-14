import { dashboardKeyboardResize } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F18',
  title: 'Keyboard resizing',
  description: 'A focused handle resizes with the arrow keys by one cell, and Shift+arrow resizes by a larger step. Enter or Space toggles an explicit resize mode, and Escape reverts. Every change is announced through a live region.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('key', 'arrow', ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']), num('step', 'step', 1, 1, 3)],
  api: [{ kind: 'Function', name: 'dashboardKeyboardResize', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardKeyboardResize({ w: 3, h: 2 }, String(v.key), Number(v.step))`,
  render(target, v, doc) {
    const r = dashboardKeyboardResize({ w: 3, h: 2 }, String(v.key), Number(v.step));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
