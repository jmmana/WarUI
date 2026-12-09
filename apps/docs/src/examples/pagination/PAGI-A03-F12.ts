import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F12',
  title: 'Configurable Sub-Part Ordering (Layout Definition)',
  description: 'layout is the ordered list of parts.',
  expected: 'Each button applies another order or omits parts.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
  ],
  setup({ element, button }) {
    for (const value of [
      'info,size,pager,jumper',
      'pager,info',
      'jumper,pager,size',
    ])
      button(String(value), () => {
        element.layout = value;
      });
  },
});
