import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F07',
  'No results state',
  'Type a query to echo it as literal text. Clear filters emits an action.',
  { name: 'query', label: 'Search query', type: 'text', default: 'Invoices' },
  { type: 'no-results' },
);
