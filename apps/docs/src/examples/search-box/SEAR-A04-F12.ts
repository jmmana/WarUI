import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A04-F12',
  'Right-to-left and mixed text',
  'Right-to-left layout mirrors the box.',
  [
    ['label', 'Search'],
    ['value', '\u0628\u062d\u062b'],
    ['suggestions', '\u0628\u062d\u062b; \u0628\u064a\u0627\u0646\u0627\u062a'],
  ],
  { dir: 'rtl', lang: 'ar' },
);
