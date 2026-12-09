import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F05',
  title: 'Page size changes with anchor preservation',
  description: 'A new page size keeps the first visible item, or your anchor.',
  expected: 'From page 5, size 20 lands on page 3.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page', '5'],
  ],
  events: ['war-page-size-change'],
  setup({ element, button }) {
    button('Anchor on item 90', () => {
      element.resolveAnchor = () => 89;
    });
  },
});
