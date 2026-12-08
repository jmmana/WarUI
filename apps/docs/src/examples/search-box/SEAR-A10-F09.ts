import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A10-F09',
  'Data adapters',
  'An adapter is just a provider function. Simulated locally.',
  [['label', 'Search']],
  { provider: 'merge' },
);
