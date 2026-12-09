import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F03',
  title: 'Descriptive per-item accessible labels',
  description: 'Every item has a name that says what it does.',
  expected: 'The log lists "Go to first page", "Page 2" and so on.',
  attributes: [
    ['total-items', '95'],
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
