import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A05-F10',
  'URL and state synchronisation',
  'The query is mirrored in the address bar as ?q=.',
  [
    ['label', 'Search'],
    ['sync-url', 'q'],
  ],
);
