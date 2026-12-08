import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A08-F11',
  'Scoped theming and inheritance',
  'Tokens set on a parent apply to every box inside.',
  [
    ['label', 'Search'],
    ['style', '--war-search-box-radius:0'],
  ],
);
