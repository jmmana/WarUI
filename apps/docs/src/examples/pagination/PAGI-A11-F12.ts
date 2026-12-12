import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationStore (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F12',
  'Solid accessor store',
  'A subscribable store for accessors.',
  'Cleanup disposes the subscription.',
  [[['total-items', '95']]],
);
