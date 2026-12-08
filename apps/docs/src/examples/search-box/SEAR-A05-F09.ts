import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A05-F09',
  'Analytics-free usage hooks',
  'Plain events let you add your own analytics; the box sends nothing itself.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
  ],
  { log: 'war-search' },
);
