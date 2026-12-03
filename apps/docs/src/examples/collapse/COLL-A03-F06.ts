import { collapseGroupExample } from '../../lib/collapse-group-example.js';
import { choice } from '../../lib/element-example.js';
export default collapseGroupExample(
  'COLL-A03-F06',
  'Group variants',
  'Change spacing and borders around accordion panels.',
  choice('variant', 'Group variant', 'card', [
    'bordered',
    'separated',
    'flush',
    'card',
  ]),
  (group, value) => {
    if (
      value === 'bordered' ||
      value === 'separated' ||
      value === 'flush' ||
      value === 'card'
    )
      group.variant = value;
  },
);
