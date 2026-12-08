import { warSearchBoxExample } from '../../lib/search-box-example.js';
import { TABLE } from '../../lib/search-box-features.js';

export default warSearchBoxExample(
  'SEAR-A06-F02',
  'Table and grid search',
  'Filters table rows as you type.',
  [
    ['label', 'Search'],
    ['filter-in', '.item'],
    ['value', 'ana'],
  ],
  { html: TABLE },
);
