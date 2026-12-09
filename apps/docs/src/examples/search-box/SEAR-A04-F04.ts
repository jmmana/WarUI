import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A04-F04',
  'Overlay and full-screen search',
  'Overlay mode opens the box over the page with a backdrop.',
  [
    ['label', 'Search'],
    ['mode', 'overlay'],
    [
      'suggestions',
      'Apple; Apricot; Avocado; Banana; Blueberry; Cherry; Grape; Lemon',
    ],
  ],
);
