import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A09-F08',
  'Locale switching at run time',
  'Change lang at run time and the strings follow.',
  [
    ['label', 'Search'],
    ['result-count', '3'],
    ['value', 'x'],
  ],
  { lang: 'es' },
);
