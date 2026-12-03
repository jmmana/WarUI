import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F09',
  'Error state',
  'Expand the details or activate Retry to see the action.',
  {
    name: 'details',
    label: 'Error details',
    type: 'text',
    default: 'The service did not respond.',
  },
  { type: 'error', 'help-url': '/components/' },
);
