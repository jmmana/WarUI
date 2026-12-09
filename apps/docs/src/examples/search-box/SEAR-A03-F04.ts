import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A03-F04',
  'Active filter chips',
  'Active filters show as chips with remove buttons.',
  [
    ['label', 'Search'],
    ['filters', 'status:open, owner:Ana, tag:billing'],
  ],
  { log: 'war-input' },
);
