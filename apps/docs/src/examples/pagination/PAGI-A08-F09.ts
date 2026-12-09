import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F09',
  title: 'Sequential focus strategy (default)',
  description: 'By default every enabled control is its own Tab stop.',
  expected: 'Tab moves control by control.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
  },
});
