import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A01-F03',
  'Built-in illustrations',
  'Choose which decorative illustration appears above the message.',
  choice('illustration', 'Illustration', 'no-data', [
    'no-data',
    'no-results',
    'offline',
  ]),
  { title: 'Nothing to show' },
);
