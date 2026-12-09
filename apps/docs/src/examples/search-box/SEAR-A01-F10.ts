import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F10',
  'Paste and multi-term queries',
  'Multi-line pasted text becomes one query; quoted phrases stay one term.',
  [
    ['label', 'Search'],
    ['value', "cat 'red dog' bird"],
  ],
  { log: 'war-search' },
);
