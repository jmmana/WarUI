import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A08-F01',
  'Navigation landmark name',
  'The nav landmark is named "Pagination" unless a label is given.',
  'Inspect the accessibility tree: two differently named landmarks.',
  [
    [['total-pages', '5']],
    [
      ['total-pages', '5'],
      ['label', 'Search results pages'],
    ],
  ],
);
