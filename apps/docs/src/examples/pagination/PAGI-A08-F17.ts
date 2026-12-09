import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F17',
  title: 'High-contrast theme and contrast-safe tokens',
  description: 'A high-contrast theme built from system colours.',
  expected:
    'Borders thicken and the current page is highlighted and underlined.',
  attributes: [
    ['total-items', '95'],
    ['theme', 'high-contrast'],
  ],
  setup({ element, button }) {
    button(
      'Toggle theme',
      () =>
        element.toggleAttribute('theme') &&
        element.setAttribute('theme', 'high-contrast'),
    );
  },
});
