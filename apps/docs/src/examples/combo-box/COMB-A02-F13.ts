import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F13',
  'Relevance sorting of matches',
  'Exact and prefix matches rank above matches inside a word.',
  [['sort', 'relevance']],
  {
    options: [
      'Papua New Guinea',
      'Guinea-Bissau',
      'Equatorial Guinea',
      'Guinea',
    ],
  },
);
