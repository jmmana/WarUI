import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F06',
  'State attributes',
  'Switch between states and inspect the data-state attribute on the host.',
  choice('state', 'State', 'loading', [
    'loading',
    'empty',
    'error',
    'no-results',
  ]),
  {},
);
