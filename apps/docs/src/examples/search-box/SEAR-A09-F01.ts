import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A09-F01',
  'Right-to-left mirroring',
  'Layout mirrors in right-to-left languages.',
  [
    ['label', 'Search'],
    ['suggestions', '\u0628\u062d\u062b; \u0628\u064a\u0627\u0646\u0627\u062a'],
    ['value', '\u0628'],
  ],
  { dir: 'rtl', lang: 'ar' },
);
