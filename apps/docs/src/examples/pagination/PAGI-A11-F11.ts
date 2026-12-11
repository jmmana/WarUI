import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationStore (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F11',
  'Svelte store contract',
  'The store calls back immediately and returns an unsubscribe.',
  'The first value arrives synchronously.',
  [[['total-items', '95']]],
);
