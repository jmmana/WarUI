import { dashboardClampCells } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F04',
  title: 'Min/max size in grid cells',
  description: 'Widgets declare minW, maxW, minH and maxH in cells. During a resize the widget clamps to these bounds and the user gets visual feedback at the limit. This keeps widget content usable at every size.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('w', 'width', 9, 0, 12), num('maxW', 'max width', 6, 1, 12)],
  api: [{ kind: 'Function', name: 'dashboardClampCells', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardClampCells({ w: Number(v.w), h: 1 }, { minW: 2, maxW: Number(v.maxW) })`,
  render(target, v, doc) {
    const r = dashboardClampCells({ w: Number(v.w), h: 1 }, { minW: 2, maxW: Number(v.maxW) });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
