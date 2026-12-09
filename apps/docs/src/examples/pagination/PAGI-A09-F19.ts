import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F19',
  title: 'Runtime direction switching without remount',
  description: 'Changing dir updates the same element.',
  expected: 'The layout mirrors while the page is kept.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-quick-jumper', true],
  ],
  setup({ element, button }) {
    for (const value of ['ltr', 'rtl'])
      button(value || 'default', () => {
        element.dir = value;
      });
    button('Go to page 3', () => element.goTo(3));
  },
});
