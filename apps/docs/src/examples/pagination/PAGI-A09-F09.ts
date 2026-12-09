import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F09',
  title: 'Localised accessible names and descriptions',
  description: 'Accessible names follow the language.',
  expected: 'The log lists Spanish names.',
  attributes: [
    ['total-items', '95'],
    ['show-first-button', true],
    ['show-last-button', true],
    ['lang', 'es'],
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
