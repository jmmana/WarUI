import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F04',
  'Debounced search as you type',
  'Search runs 300 ms after you stop typing.',
  [
    ['label', 'Search'],
    ['debounce', '300'],
  ],
  { log: 'war-search' },
);
