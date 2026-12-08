import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A09-F03',
  'Locale number formatting',
  'Counts use the language of the page.',
  [
    ['label', 'Search'],
    ['result-count', '1234567'],
    ['value', 'x'],
  ],
  { lang: 'de' },
);
