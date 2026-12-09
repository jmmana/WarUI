import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F09',
  'Search scope selector',
  'A scope selector narrows the search.',
  [
    ['label', 'Search'],
    ['scopes', 'All, Docs, People'],
    ['submit-button', true],
  ],
  { log: 'war-search' },
);
