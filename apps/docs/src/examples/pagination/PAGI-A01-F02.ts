import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A01-F02',
  'Total pages instead of total items',
  'Supply the page count directly. When both totals are set, totalItems wins and a warning is emitted.',
  'The first shows 42 pages; the second shows 10.',
  [
    [['total-pages', '42']],
    [
      ['total-pages', '42'],
      ['total-items', '95'],
    ],
  ],
);
