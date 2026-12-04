import { collapseStyleExample } from '../../lib/collapse-example.js';
import { check } from '../../lib/element-example.js';

export default collapseStyleExample(
  {
    featureId: 'COLL-A06-F10',
    title: 'Customize the label and empty message',
    expectedBehavior:
      'Supply named slots for the empty state and the accessible button label, or use the defaults.',
    controls: [check('demo-custom', 'Custom markup', true)],
  },
  '',
  [],
  undefined,
  (v) =>
    v['demo-custom']
      ? '<strong slot="label">Archived orders</strong><p slot="empty">No orders have been archived.</p>'
      : '',
);
