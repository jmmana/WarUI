import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A02-F07',
  'Background and border',
  'Switch between plain, dashed, tinted and filled treatments.',
  choice('appearance', 'Appearance', 'soft', [
    '',
    'outlined',
    'soft',
    'filled',
  ]),
  { type: 'completed', tone: 'neutral', shape: 'rounded' },
);
