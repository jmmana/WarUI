import { dashboardSplitActions } from '@warlockcode/warui-core';
import { dashboardExample, lines, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F07',
  title: 'Header Action Buttons',
  description:
    'Actions show as buttons; extras collapse into an overflow menu.',
  expectedBehavior:
    'Only maxVisible actions are visible; flagged and surplus actions move to the overflow list.',
  controls: [num('max', 'Max visible', 2, 0, 5)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardSplitActions',
      type: '(actions, maxVisible)',
      description: 'Splits actions into visible and overflow.',
    },
  ],
  code: `dashboardSplitActions(actions, 2);`,
  render(target, v, doc) {
    const acts = [
      { id: 'refresh', label: 'Refresh' },
      { id: 'edit', label: 'Edit' },
      { id: 'share', label: 'Share' },
      { id: 'delete', label: 'Delete', overflow: true },
    ];
    const s = dashboardSplitActions(acts, Number(v.max));
    target.append(
      lines(
        doc,
        'Buttons',
        s.visible.map((a) => a.label),
      ),
      lines(
        doc,
        'Overflow menu',
        s.overflow.map((a) => a.label),
      ),
    );
  },
});
