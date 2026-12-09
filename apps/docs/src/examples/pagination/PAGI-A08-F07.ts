import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F07',
  title: 'Visible, non-obscured focus indicator',
  description: 'Keyboard focus draws a 2px outline outside the item.',
  expected: 'Tab through the pager: the ring is never covered.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
  },
});
