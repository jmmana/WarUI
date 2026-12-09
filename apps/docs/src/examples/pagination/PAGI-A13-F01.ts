import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F01',
  title: 'Stable Part Selectors (data-part Anatomy)',
  description: 'Each control carries a stable data-part and CSS part.',
  expected: 'The log lists the anatomy.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    button('Read', () =>
      log(
        [...element.shadowRoot!.querySelectorAll('[data-type]')]
          .map((node) => node.getAttribute('data-part'))
          .join('; '),
      ),
    );
  },
});
