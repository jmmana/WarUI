import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F06',
  title: 'Native element choice: buttons versus links',
  description: 'Buttons change state; links are used when pages have URLs.',
  expected: 'Each button switches the native element.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    button('Links', () => {
      element.getPageHref = (page: number) => `?demoPage=${page}`;
    });
    button('Buttons', () => {
      element.getPageHref = undefined;
    });
  },
});
