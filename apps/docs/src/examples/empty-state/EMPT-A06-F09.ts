import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F09',
  'Typography and number styling',
  'Change the text scale while the date keeps tabular number styling.',
  choice('font-scale', 'Text scale', 'normal', ['small', 'normal', 'large']),
  { type: 'coming-soon', date: '2027-01-15' },
);
