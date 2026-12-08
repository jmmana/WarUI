import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A01-F01',
  'Default state',
  'With only the total set, it starts on page 1 with 10 items per page.',
  '95 items give 10 pages; clicking a page updates the readout.',
  [[['total-items', '95']]],
);
