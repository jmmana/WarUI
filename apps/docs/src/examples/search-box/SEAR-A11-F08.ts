import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A11-F08',
  'Empty, loading and invalid data states',
  'Empty, loading and invalid data each show a message.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['empty-text', 'No data'],
    ['value', 'zzz'],
  ],
);
