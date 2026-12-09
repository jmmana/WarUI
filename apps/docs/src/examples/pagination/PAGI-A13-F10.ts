import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F10',
  title: 'Accessibility Tree Snapshot',
  description:
    'A snapshot of roles, names and states read from the shadow tree.',
  expected: 'Compare it with the browser accessibility inspector.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ doc, element, target, button }) {
    button('Snapshot', () => {
      const root = element.shadowRoot!;
      const lines = [
        `navigation "${root.querySelector('nav')?.getAttribute('aria-label')}"`,
        ...[...root.querySelectorAll('[data-type]')].map(
          (node) =>
            `  button "${node.getAttribute('aria-label')}"${node.hasAttribute('aria-current') ? ' current' : ''}${node.hasAttribute('disabled') ? ' disabled' : ''}`,
        ),
      ];
      const output = doc.createElement('pre');
      output.textContent = lines.join('\n');
      target.append(output);
    });
  },
});
