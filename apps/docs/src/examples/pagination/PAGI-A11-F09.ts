import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationStore (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F09',
  'Vue composable store',
  'A subscribable store for a composable.',
  'Unsubscribing on scope dispose leaves no listener.',
  [[['total-items', '95']]],
);
