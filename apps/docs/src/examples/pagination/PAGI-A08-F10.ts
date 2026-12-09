import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F10',
  title: 'Roving tabindex focus strategy',
  description: 'One Tab stop; arrow keys move inside the pager.',
  expected: 'Tab enters on the current page; arrows move focus.',
  attributes: [
    ['total-items', '95'],
    ['focus-strategy', 'roving'],
  ],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
  },
});
