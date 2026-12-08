import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A02-F04',
  'Inline completion',
  'The rest of the best match shows as ghost text; Tab accepts it.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['inline', true],
  ],
);
