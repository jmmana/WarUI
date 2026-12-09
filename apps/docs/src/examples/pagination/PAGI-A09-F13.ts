import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F13',
  title: 'Direction-aware keyboard navigation',
  description: 'Arrow keys follow the visual direction.',
  expected: 'In RTL, Left moves to the next item.',
  attributes: [
    ['total-items', '95'],
    ['dir', 'rtl'],
    ['focus-strategy', 'roving'],
  ],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
  },
});
