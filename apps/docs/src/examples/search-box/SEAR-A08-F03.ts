import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A08-F03',
  'High-contrast theme',
  'A strong theme with thick borders and focus, independent of the system mode.',
  {
    attributes: [
      ['label', 'Search'],
      ['theme', 'high-contrast'],
      ['submit-button', true],
      [
        'suggestions',
        'Apple|Fruit; Banana|Fruit; Carrot|Vegetables; Dill|Herbs',
      ],
    ],
  },
);
