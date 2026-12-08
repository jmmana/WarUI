import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A11-F03',
  'Incremental updates and animation',
  'Updating the query updates the list in place.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['value', 'a'],
  ],
);
