import { dashboardPanelOps } from '@warlockcode/warui-core';
import { dashboardExample, pre, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F16',
  title: 'Programmatic Add, Remove and Update of Panels',
  description: 'Immutable add, remove and update operations.',
  expectedBehavior:
    'Adding an existing id throws; update never changes the id.',
  controls: [sel('op', 'Operation', ['add', 'remove', 'update'])],
  api: [
    {
      kind: 'Function',
      name: 'dashboardPanelOps',
      type: '(defs) => { add, remove, update, find }',
      description: 'Immutable operations.',
    },
  ],
  code: `dashboardPanelOps(defs).add({ id: 'c' });`,
  render(target, v, doc) {
    const ops = dashboardPanelOps([{ id: 'a' }, { id: 'b' }]);
    const out =
      v.op === 'remove'
        ? ops.remove('a')
        : v.op === 'update'
          ? ops.update('a', { title: 'Renamed' })
          : ops.add({ id: 'c' });
    target.append(pre(doc, String(v.op), JSON.stringify(out)));
  },
});
