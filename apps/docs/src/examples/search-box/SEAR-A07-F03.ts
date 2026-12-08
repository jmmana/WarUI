import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A07-F03',
  'Focus management',
  'Focus stays in the field; Escape closes, then clears; clear keeps focus.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['value', 'a'],
  ],
);
