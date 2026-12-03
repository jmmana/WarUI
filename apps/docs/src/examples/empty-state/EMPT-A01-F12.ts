import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F12',
  'Coming soon',
  'Enter an ISO date to see it localized and activate Subscribe.',
  { name: 'date', label: 'ISO date', type: 'text', default: '2027-01-15' },
  { type: 'coming-soon' },
);
