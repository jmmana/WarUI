import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F20',
  title: 'Screen reader testing guidance and expected-output matrix',
  description:
    'A matrix of role, name and state read from the live element, to compare with your screen reader.',
  expected: 'Each line is what should be spoken.',
  attributes: [['total-items', '95']],
  setup({ doc, element, target, button }) {
    button('Build expected output', () => {
      const lines = [
        ...element.shadowRoot!.querySelectorAll('[data-type]'),
      ].map(
        (node) =>
          `button | ${node.getAttribute('aria-label')} | ${
            node.hasAttribute('aria-current')
              ? 'current page'
              : node.hasAttribute('disabled')
                ? 'unavailable'
                : 'enabled'
          }`,
      );
      const table = doc.createElement('pre');
      table.textContent = lines.join('\n');
      target.append(table);
    });
  },
});
