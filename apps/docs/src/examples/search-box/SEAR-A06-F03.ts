import { warSearchBoxExample } from '../../lib/search-box-example.js';
import { ITEM_LIST } from '../../lib/search-box-features.js';

export default warSearchBoxExample(
  'SEAR-A06-F03',
  'Tree and menu search',
  'Filters a list or tree of items.',
  [
    ['label', 'Search'],
    ['filter-in', '.item'],
    ['value', 'alpha'],
  ],
  { html: ITEM_LIST },
);
