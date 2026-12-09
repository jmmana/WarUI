import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F13',
  title: 'Focus management after page change',
  description: 'Focus stays in the pager after a page change.',
  expected: 'Activate Next until it disables: focus moves to the current page.',
  attributes: [['total-pages', '8']],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
  },
});
