import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationGuardRouter (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A06-F18',
  'Guarded router back navigation',
  'A guard can veto a route change and restore the URL.',
  'Back asks via the guard; a veto restores page with replace.',
  [[['total-items', '95']]],
);
