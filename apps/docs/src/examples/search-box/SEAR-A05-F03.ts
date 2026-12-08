import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A05-F03',
  'Caching and prefetching',
  'Repeated queries are answered from the cache without a new request.',
  [
    ['label', 'Search'],
    ['cache', '20'],
  ],
  { provider: 'slow' },
);
