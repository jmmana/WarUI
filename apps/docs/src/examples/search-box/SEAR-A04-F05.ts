import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A04-F05',
  'Command palette mode',
  'Command-palette mode: shortcut Ctrl or Cmd + K, list always visible.',
  [
    ['label', 'Search'],
    ['mode', 'palette'],
    ['shortcut', 'mod+k'],
    ['suggestions', 'Open file; Go to line; Toggle theme; Show commands'],
  ],
);
