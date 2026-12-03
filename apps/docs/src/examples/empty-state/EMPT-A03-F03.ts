import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A03-F03',
  'Clear filters',
  'Set the active filter count, then activate Clear filters.',
  {
    name: 'filter-count',
    label: 'Active filters',
    type: 'number',
    default: 3,
    min: 0,
    max: 20,
  },
  { type: 'no-results' },
);
