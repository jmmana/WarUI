import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A01-F04',
  'Icon variant',
  'Choose an icon for a compact empty state.',
  choice('icon', 'Icon', 'check', ['check', 'error', 'offline']),
  { title: 'Compact state', size: 'sm' },
);
