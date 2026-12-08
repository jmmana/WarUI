import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F06',
  'IME and composition handling',
  'During IME composition no search runs; it runs after composition ends.',
  [
    ['label', 'Search'],
    ['debounce', '300'],
  ],
  { log: 'war-search' },
);
