import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationBehaviourDiff (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F20',
  'Behaviour diff',
  'Compares token lists between versions.',
  'Added and removed tokens are listed.',
  [[['total-items', '95']]],
);
