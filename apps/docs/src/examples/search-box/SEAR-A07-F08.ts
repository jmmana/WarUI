import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A07-F08',
  'Tooltips and hover content',
  'Tool buttons show their name on focus and hover; Escape dismisses it.',
  {
    attributes: [
      ['label', 'Focus a button'],
      ['tooltips', true],
      ['builder', 'author'],
      ['image-search', true],
    ],
    css: 'war-search-box { margin-block-start: 2rem; }',
  },
);
