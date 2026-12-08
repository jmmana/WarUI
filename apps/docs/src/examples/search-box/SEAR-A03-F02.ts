import { warSearchBoxExample } from '../../lib/search-box-example.js';
import { PAGE_REGION } from '../../lib/search-box-features.js';

export default warSearchBoxExample(
  'SEAR-A03-F02',
  'Highlighting terms in results',
  'The query is highlighted inside the page text.',
  [
    ['label', 'Search'],
    ['find-in', '#doc'],
    ['value', 'alpha'],
  ],
  { html: PAGE_REGION },
);
