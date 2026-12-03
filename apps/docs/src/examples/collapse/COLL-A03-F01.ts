import { collapseGroupExample } from '../../lib/collapse-group-example.js';
import { choice } from '../../lib/element-example.js';
export default collapseGroupExample(
  'COLL-A03-F01',
  'Single-open mode',
  'Open a panel to close the previous selection.',
  choice('initial', 'Initial selection', 'invoice', [
    'invoice',
    'account',
    'support',
  ]),
  (group, value) => {
    group.value = [String(value)];
  },
);
