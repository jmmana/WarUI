import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationSerializeState (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F15',
  'SSR state serialisation',
  'State is serialised safely and hydrated with sane defaults.',
  'The serialised text has no angle brackets.',
  [[['total-items', '95']]],
);
