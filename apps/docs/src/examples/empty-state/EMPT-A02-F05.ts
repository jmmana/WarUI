import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A02-F05',
  'Sizes and density',
  'Choose the size of the illustration and message spacing.',
  choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
  { type: 'completed', icon: 'check' },
);
