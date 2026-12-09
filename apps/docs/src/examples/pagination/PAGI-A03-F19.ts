import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F19',
  title: 'Container-Width Adaptive Collapsing with Part Priority',
  description: 'Rules by container width drop the least important parts first.',
  expected: 'Narrow drops the jumper, then the selector and summary.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
  ],
  setup({ element, button }) {
    element.breakpoints = [
      { maxWidth: 640, layout: 'info,size,pager' },
      { maxWidth: 380, layout: 'pager', variant: 'compact' },
    ];
    for (const width of ['', '36rem', '20rem'])
      button(width || 'Full width', () => {
        element.style.maxInlineSize = width;
      });
  },
});
