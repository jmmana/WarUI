import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F08',
  title: 'Touch target sizing and spacing',
  description: 'Items are at least 24px, and 44px on touch screens.',
  expected: 'Measure reports the smallest target.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    for (const value of ['xs', 'md', 'lg'])
      button(String(value), () => {
        element.size = value;
      });
    button('Measure', () => {
      const sizes = [...element.shadowRoot!.querySelectorAll('button')].map(
        (node) => node.getBoundingClientRect(),
      );
      log(
        `smallest ${Math.min(...sizes.map((r) => r.width))} x ${Math.min(...sizes.map((r) => r.height))} px`,
      );
    });
  },
});
