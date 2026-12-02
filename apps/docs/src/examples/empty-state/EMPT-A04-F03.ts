import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A04-F03',
  'Data states',
  'Switch among loading, error, empty, no results and populated data.',
  choice('state', 'Data state', 'empty', [
    'loading',
    'error',
    'empty',
    'no-results',
    'filled',
  ]),
  {},
);
