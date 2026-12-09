import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F15',
  'Recent searches list',
  'Search and choose a customer; reopen with an empty box to run the search again.',
  {
    attributes: [
      ['label', 'Customer'],
      ['searchable', true],
    ],
    options: ['Acme', 'Globex', 'Initech', 'Umbrella'],
    props: { recentSearchesMax: 5 },
    events: ['war-recent-searches-change', 'war-recent-search-select'],
  },
);
