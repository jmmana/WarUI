import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A07-F01',
  'Right-to-left mirroring',
  'Change direction and see the horizontal layout and controls mirror.',
  choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto']),
  { type: 'first-use', layout: 'horizontal', illustration: 'no-data' },
);
