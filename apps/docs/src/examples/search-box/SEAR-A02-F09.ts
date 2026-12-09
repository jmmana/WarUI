import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A02-F09',
  'Spelling and typo tolerance',
  'One typo is tolerated: "bananna" still finds Banana.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['fuzzy', true],
    ['value', 'bananna'],
  ],
);
