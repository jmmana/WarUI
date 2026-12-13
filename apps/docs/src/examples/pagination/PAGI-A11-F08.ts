import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationStore (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F08',
  'React store binding',
  'A subscribable store for useSyncExternalStore.',
  'Subscriptions are released exactly once.',
  [[['total-items', '95']]],
);
