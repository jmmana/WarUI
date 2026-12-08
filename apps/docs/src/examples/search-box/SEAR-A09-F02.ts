import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A09-F02',
  'Translatable strings',
  'Built-in strings in English and Spanish.',
  [
    ['label', 'Search'],
    ['value', 'factura'],
    ['result-count', '4'],
  ],
  { lang: 'es' },
);
