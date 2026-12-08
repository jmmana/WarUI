import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A11-F04',
  'Memory and cleanup',
  'Timers, requests and highlights are released when the box is removed.',
  [
    ['label', 'Search'],
    ['debounce', '300'],
  ],
);
