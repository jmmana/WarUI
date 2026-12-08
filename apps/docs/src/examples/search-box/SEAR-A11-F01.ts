import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A11-F01',
  'Rendering cost and frame budget',
  'Rendering only the visible suggestions (max-suggestions).',
  [
    ['label', 'Search'],
    ['max-suggestions', '5'],
  ],
  { many: 500 },
);
