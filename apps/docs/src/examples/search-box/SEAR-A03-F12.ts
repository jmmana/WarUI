import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A03-F12',
  'No-result recovery',
  'With zero results the box offers a "did you mean" fix.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['result-count', '0'],
    ['value', 'bananna'],
  ],
);
