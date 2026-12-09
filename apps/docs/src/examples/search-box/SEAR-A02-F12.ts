import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A02-F12',
  'Empty, loading and error states',
  'Empty, loading and error states have their own messages.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
    ['empty-text', 'Nothing matches that'],
    ['value', 'zzz'],
  ],
);
