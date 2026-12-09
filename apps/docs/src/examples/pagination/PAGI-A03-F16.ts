import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F16',
  title: 'Sibling / Boundary Count and Ellipsis Presentation',
  description:
    'Sibling and boundary counts and ellipsis behaviour shape the numbers.',
  expected: 'Change each count and make the ellipsis clickable.',
  attributes: [
    ['total-pages', '20'],
    ['page', '10'],
  ],
  setup({ element, button }) {
    for (const count of [0, 1, 2]) {
      button(`siblings ${count}`, () => {
        element.siblingCount = count;
      });
      button(`boundary ${count}`, () => {
        element.boundaryCount = count;
      });
    }
    button('Clickable ellipsis', () => {
      element.ellipsisAction = 'jump';
    });
  },
});
