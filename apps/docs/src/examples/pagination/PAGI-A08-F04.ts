import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A08-F04',
  'Disabled semantics at boundaries',
  'Native disabled removes focus; the aria strategy keeps controls focusable.',
  'Tab through both: only the second reaches Previous on page 1.',
  [
    [['total-pages', '5']],
    [
      ['total-pages', '5'],
      ['disabled-strategy', 'aria'],
    ],
  ],
);
