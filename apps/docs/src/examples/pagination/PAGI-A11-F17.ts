import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationFormValue (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F17',
  'Form value contribution',
  'Contributes the page to a form entry unless disabled.',
  'Disabled yields no entry.',
  [[['total-items', '95']]],
);
