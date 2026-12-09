import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A05-F02',
  'Server-side search',
  'An async provider supplies suggestions; stale answers are dropped. The provider is a local simulation, no real server.',
  [['label', 'Search']],
  { provider: 'slow' },
);
