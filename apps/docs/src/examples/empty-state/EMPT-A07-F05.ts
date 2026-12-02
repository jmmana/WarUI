import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A07-F05',
  'Bidirectional text',
  'Enter mixed-direction text to see grapheme-safe abbreviation and isolation.',
  {
    name: 'query',
    label: 'Query',
    type: 'text',
    default: 'Invoices فاتورة 2027',
  },
  { type: 'no-results', abbreviate: '12' },
);
