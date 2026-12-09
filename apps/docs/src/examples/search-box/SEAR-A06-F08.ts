import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A06-F08',
  'Code and symbol search',
  'Symbol search with the kind as detail.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'renderRow|Functions|grid.ts; Row|Types|grid.ts; rowCount|Variables|grid.ts',
    ],
    ['value', 'row'],
  ],
);
