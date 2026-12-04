import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A02-F06',
  'Alignment and spacing',
  'Choose logical alignment for the illustration, text and actions.',
  choice('align', 'Alignment', 'center', ['start', 'center', 'end']),
  { type: 'first-use', illustration: 'no-data' },
);
