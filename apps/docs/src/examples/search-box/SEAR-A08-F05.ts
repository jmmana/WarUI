import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A08-F05',
  'Exposed parts',
  'Style the pieces from outside with ::part().',
  {
    attributes: [
      ['label', 'Styled by parts'],
      ['submit-button', true],
      ['value', 'a'],
      [
        'suggestions',
        'Apple|Fruit; Banana|Fruit; Carrot|Vegetables; Dill|Herbs',
      ],
    ],
    css: 'war-search-box::part(input) { border-style: dashed; } war-search-box::part(label) { font-weight: 700; } war-search-box::part(submit-button) { border-radius: 999px; } war-search-box::part(option) { font-style: italic; }',
    script: 'war-search-box::part(input) { border-style: dashed; }',
  },
);
