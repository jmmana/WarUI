import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F04',
  'Density and size',
  'Change density while preserving the selected illustration size.',
  choice('density', 'Density', 'compact', [
    'compact',
    'comfortable',
    'spacious',
  ]),
  { type: 'completed', size: 'lg', icon: 'check' },
);
