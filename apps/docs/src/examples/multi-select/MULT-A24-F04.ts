import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F04',
  'Safe Search Match Highlighting',
  'Match highlighting wraps matches in a mark element without turning labels into HTML.',
  [['highlight', true]],
  {
    options: [
      '<img src=x onerror=alert(1)>',
      '<b>Bold</b> label',
      'Normal text',
    ],
  },
);
