import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A02-F01',
  'Full-page layout',
  'Switch between page and inline layouts to see viewport-based spacing.',
  choice('variant', 'Layout', 'page', ['page', 'inline']),
  { type: 'first-use' },
);
