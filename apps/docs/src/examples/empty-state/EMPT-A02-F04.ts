import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A02-F04',
  'Horizontal layout',
  'Toggle the image placement beside or above the message.',
  choice('layout', 'Image placement', 'horizontal', ['horizontal', 'vertical']),
  { type: 'no-results', illustration: 'no-results' },
);
