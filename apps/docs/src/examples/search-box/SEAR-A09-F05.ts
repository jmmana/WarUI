import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A09-F05',
  'Bidirectional text',
  'Mixed-direction text keeps its order.',
  [
    ['label', 'Search'],
    ['value', 'abc \u05e9\u05dc\u05d5\u05dd 123'],
  ],
  { dir: 'rtl', lang: 'he' },
);
