import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F07',
  'Trim, normalise and sanitise',
  'The search event carries the trimmed, collapsed, lowercase query.',
  [
    ['label', 'Search'],
    ['normalize', 'trim collapse lower accents'],
    ['value', '  H\u00e9llo   W\u00f6rld '],
  ],
  { log: 'war-search' },
);
