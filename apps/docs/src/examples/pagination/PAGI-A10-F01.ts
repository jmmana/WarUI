import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F01',
  title: 'Default Theme Driven by Design Tokens',
  description: 'Colours, radius and spacing come from --war-* design tokens.',
  expected: 'Changing a global token restyles the pager.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    button('Change primary token', () =>
      element.style.setProperty('--war-color-primary', '#7a1f5c'),
    );
    button('Reset', () => element.removeAttribute('style'));
  },
});
