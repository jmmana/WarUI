import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationBudgetReport (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F21',
  'Budget report',
  'Compares package sizes to budgets.',
  'Packages over budget are flagged.',
  [[['total-items', '95']]],
);
