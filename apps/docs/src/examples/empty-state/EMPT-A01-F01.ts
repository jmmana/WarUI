import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F01',
  'Title and description',
  'Edit the heading while the supporting description stays visible.',
  { name: 'title', label: 'Heading', type: 'text', default: 'No items yet' },
  { description: 'Create an item to get started.' },
);
