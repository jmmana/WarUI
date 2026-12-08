import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F02',
  'Submit by Enter and button',
  'Enter or the search button fires war-search.',
  [
    ['label', 'Search'],
    ['submit-button', true],
    ['value', 'invoice'],
  ],
  { log: 'war-search' },
);
