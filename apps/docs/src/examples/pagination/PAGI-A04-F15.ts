import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F15',
  title: 'Disabled, loading and auto-hide states',
  description:
    'Disabled and loading lock the controls; one page can hide everything.',
  expected: 'Each button shows one state; 5 items hide the component.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
    ['hide-on-single-page', true],
  ],
  setup({ element, button }) {
    button('Disabled', () => {
      element.disabled = !element.disabled;
    });
    button('Loading', () => {
      element.loading = !element.loading;
    });
    for (const total of [5, 95])
      button(`${total} items`, () => {
        element.totalItems = total;
      });
  },
});
