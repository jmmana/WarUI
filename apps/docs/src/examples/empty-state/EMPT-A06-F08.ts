import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F08',
  'Named colour palettes',
  'Choose a token-based palette for illustration and action accents.',
  choice('palette', 'Palette', 'categorical', [
    'sequential',
    'diverging',
    'categorical',
  ]),
  { type: 'first-use', illustration: 'no-data' },
);
