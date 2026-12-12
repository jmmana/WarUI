import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationTailwindPreset (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A10-F20',
  'Tailwind token preset',
  'Maps design tokens to a utility config.',
  'Each token maps to a var() value.',
  [[['total-items', '95']]],
);
