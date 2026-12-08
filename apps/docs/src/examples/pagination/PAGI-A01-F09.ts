import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A01-F09',
  'Empty dataset',
  'No results disable all navigation, or hide the component.',
  'The first has disabled controls; the second renders nothing; both report isEmpty=true.',
  [
    [
      ['total-items', '0'],
      ['empty-page-count', '1'],
    ],
    [
      ['total-items', '0'],
      ['hide-when-empty', true],
    ],
  ],
);
