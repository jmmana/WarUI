import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A10-F08',
  'Typed API and events',
  'Typed events: war-input, war-search, war-select, war-scope, war-sort.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
  ],
  { log: 'war-search' },
);
