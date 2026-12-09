import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F19',
  title: 'RTL and localized accessibility behaviour',
  description: 'Names are localized and arrows mirror in right-to-left.',
  expected: 'The log lists Spanish names.',
  attributes: [
    ['total-items', '95'],
    ['lang', 'es'],
    ['dir', 'rtl'],
    ['show-info', true],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ element, log, button }) {
    button('Read names', () =>
      log(
        [...element.shadowRoot!.querySelectorAll('[data-type]')]
          .map((node) => node.getAttribute('aria-label'))
          .join('; '),
      ),
    );
  },
});
