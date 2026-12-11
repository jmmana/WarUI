import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationDiagnostics (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A12-F20',
  'Diagnostics once per code',
  'Each diagnostic code is emitted once.',
  'Repeated codes are silent.',
  [[['total-items', '95']]],
);
