import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationForbiddenImports (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A12-F19',
  'Forbidden imports',
  'Detects modules a core entry must not import.',
  'Forbidden imports are listed.',
  [[['total-items', '95']]],
);
