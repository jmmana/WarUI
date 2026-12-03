import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F05',
  'Data as text alternative',
  'Use the visibility control to show the generated description, visually hide it, or keep it only as a linked description.',
  choice('text-alternative', 'Visibility', 'visible', [
    'visible',
    'assistive',
    'hidden',
  ]),
  { type: 'first-use', 'text-alternative': 'visible' },
  '<img slot="image" alt="An empty collection folder">',
);
