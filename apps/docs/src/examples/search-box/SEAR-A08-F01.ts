import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A08-F01',
  'Design tokens',
  '--war-search-box-* tokens control colour, radius, size.',
  [
    ['label', 'Search'],
    [
      'style',
      '--war-search-box-radius:12px;--war-search-box-border:CanvasText',
    ],
  ],
);
