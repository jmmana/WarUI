import { warSearchBoxExample } from '../../lib/search-box-example.js';
import { PAGE_REGION } from '../../lib/search-box-features.js';

export default warSearchBoxExample(
  'SEAR-A06-F01',
  'Find in page',
  'Find in page: highlights matches, Enter jumps to the next.',
  [
    ['label', 'Search'],
    ['find-in', '#doc'],
    ['value', 'alpha'],
  ],
  { html: PAGE_REGION },
);
