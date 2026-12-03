import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A03-F09',
  'Dismiss and remember',
  'Use a key to remember dismissal. Clear the key to reset the preview.',
  { name: 'persist-key', label: 'Storage key', type: 'text', default: '' },
  { type: 'first-use', dismissible: '' },
);
