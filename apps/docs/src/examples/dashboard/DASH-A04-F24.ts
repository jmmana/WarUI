import { dashboardCreateResizeHistory } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F24',
  title: 'Undo/redo and resize history',
  description: 'Committed resizes, including all neighbour reflows, are recorded as single atomic history entries. A built-in or external history store supports undo and redo through the API and through optional keyboard shortcuts.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('steps', 'undo steps', 1, 0, 3)],
  api: [{ kind: 'Function', name: 'dashboardCreateResizeHistory', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `(() => { const h = dashboardCreateResizeHistory<number>(); [1, 2, 3].forEach((s) => h.push(s)); let cur = 4; for (let i = 0; i < Number(v.steps); i++) cur = h.undo(cur) ?? cur; return cur; })()`,
  render(target, v, doc) {
    const r = (() => { const h = dashboardCreateResizeHistory<number>(); [1, 2, 3].forEach((s) => h.push(s)); let cur = 4; for (let i = 0; i < Number(v.steps); i++) cur = h.undo(cur) ?? cur; return cur; })();
    target.append(statusLine(doc, `current width ${r}`));
  },
});
