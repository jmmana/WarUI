import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationMemoCount (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A12-F08',
  'Memoised page count',
  'The page count recomputes only when its inputs change.',
  'Computations stay at two for three reads.',
  [[['total-items', '95']]],
);
