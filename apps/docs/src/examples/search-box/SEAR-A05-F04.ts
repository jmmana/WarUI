import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A05-F04',
  'Ranking and scoring',
  'Better matches rank first: prefix, then word start, then inside.',
  [
    ['label', 'Search'],
    ['suggestions', 'Grape juice; Juice bar; Apple juice; Juicer; Rejuvenate'],
    ['value', 'juice'],
  ],
);
