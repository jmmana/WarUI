import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F18',
  title: 'Runtime locale switching without remount',
  description: 'Changing lang updates the same element.',
  expected: 'Text changes while the page is kept.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
  ],
  setup({ element, button }) {
    for (const value of ['en', 'es'])
      button(value || 'default', () => {
        element.lang = value;
      });
    button('Go to page 3', () => element.goTo(3));
  },
});
