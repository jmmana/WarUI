import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F16',
  title: 'Responsive Sibling and Boundary Counts',
  description:
    'breakpoints lower sibling and boundary counts in narrow containers.',
  expected: 'Narrow shows fewer numbers.',
  attributes: [
    ['total-pages', '20'],
    ['page', '10'],
    ['sibling-count', '2'],
    ['boundary-count', '2'],
  ],
  setup({ element, button }) {
    element.breakpoints = [
      { maxWidth: 480, siblingCount: 0, boundaryCount: 1 },
    ];
    button('Narrow', () => {
      element.style.maxInlineSize = '22rem';
    });
    button('Wide', () => {
      element.style.maxInlineSize = '';
    });
  },
});
