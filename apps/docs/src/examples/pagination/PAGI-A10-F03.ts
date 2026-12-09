import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F03',
  title: 'Light and Dark Themes',
  description: 'The tokens follow the light or dark theme of any ancestor.',
  expected: 'Each button switches the theme of this demo.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ target, button }) {
    for (const theme of ['light', 'dark'])
      button(theme, () => {
        target.setAttribute('data-war-theme', theme);
        target.style.background = 'var(--war-color-surface)';
        target.style.color = 'var(--war-color-on-surface)';
      });
  },
});
