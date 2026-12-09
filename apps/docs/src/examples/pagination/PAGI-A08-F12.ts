import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F12',
  title: 'Home/End and PageUp/PageDown shortcuts',
  description: 'Home, End, PageUp and PageDown change the page.',
  expected: 'Focus the pager and press the keys.',
  attributes: [
    ['total-pages', '20'],
    ['page', '10'],
    ['keyboard-shortcuts', true],
  ],
  events: ['war-page-change'],
  setup({ element, button }) {
    button('Focus the pager', () =>
      element.shadowRoot!.querySelector<HTMLElement>('[aria-current]')?.focus(),
    );
  },
});
