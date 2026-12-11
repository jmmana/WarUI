import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationQuery (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F12',
  'Query helpers',
  'Read and drive the pager from data-part attributes.',
  'The current page and tokens are read from the DOM.',
  [[['total-items', '95']]],
);
