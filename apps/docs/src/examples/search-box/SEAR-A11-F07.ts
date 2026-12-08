import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A11-F07',
  'Error boundaries and recovery',
  'A failing source shows an error and the box keeps working.',
  [['label', 'Search']],
  { provider: 'fail' },
);
