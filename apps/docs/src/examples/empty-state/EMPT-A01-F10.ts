import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A01-F10',
  'No permission state',
  'Request access without exposing protected information.',
  choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
  { type: 'forbidden', icon: 'error' },
);
