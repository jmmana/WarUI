import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A07-F07',
  'Pointer-free alternatives',
  'Every action (clear, scope, sort, remove filter) is a button.',
  [
    ['label', 'Search'],
    ['scopes', 'All, Docs'],
    ['filters', 'type:Docs'],
    ['value', 'q'],
  ],
);
