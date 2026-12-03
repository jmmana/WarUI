import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F11',
  'Search within panels',
  'Search for matching panels and inspect the highlighted text.',
  { name: 'query', label: 'Search query', type: 'text', default: 'payment' },
  (group, value) => {
    group.searchable = true;
    group.search = String(value);
  },
);
