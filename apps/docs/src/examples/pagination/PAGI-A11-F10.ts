import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationStore (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F10',
  'Angular signal store',
  'A subscribable store for signals.',
  'Destroy cleanup leaves no listener.',
  [[['total-items', '95']]],
);
