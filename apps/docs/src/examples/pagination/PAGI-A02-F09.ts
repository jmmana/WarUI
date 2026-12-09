import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F09',
  title: 'Clickable Ellipsis Jump',
  description: 'Each ellipsis is a button that jumps into the hidden range.',
  expected: 'Click an ellipsis; jump-step changes the distance.',
  attributes: [
    ['total-pages', '20'],
    ['ellipsis-action', 'jump'],
  ],
  events: ['war-page-change'],
  setup({ element, button }) {
    for (const value of [0, 5])
      button(String(value), () => {
        element.jumpStep = value;
      });
  },
});
