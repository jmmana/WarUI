import { dashboardKeyboardMove } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F20',
  title: 'Keyboard Drag and Reposition',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('key', 'arrow', ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']), num('step', 'step', 1, 1, 4)],
  api: [{ kind: 'Function', name: 'dashboardKeyboardMove', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardKeyboardMove({ x: 2, y: 2 }, String(v.key), Number(v.step))`,
  render(target, v, doc) {
    const r = dashboardKeyboardMove({ x: 2, y: 2 }, String(v.key), Number(v.step));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
