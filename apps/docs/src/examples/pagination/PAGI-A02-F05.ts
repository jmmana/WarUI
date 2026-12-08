import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A02-F05',
  'Previous and next controls',
  'Step controls, each of which can be hidden.',
  'Previous is disabled on page 1; the second example hides it.',
  [
    [['total-pages', '10']],
    [
      ['total-pages', '10'],
      ['show-prev-button', 'false'],
    ],
  ],
);
