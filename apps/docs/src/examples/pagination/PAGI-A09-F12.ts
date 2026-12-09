import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F12',
  title: 'Logical CSS layout and visual order',
  description:
    'The layout uses logical properties, so start and end swap with direction.',
  expected: 'The summary moves to the left side in RTL.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['dir', 'rtl'],
    ['info-placement', 'end'],
  ],
  setup({ element, button }) {
    for (const value of ['ltr', 'rtl'])
      button(value || 'default', () => {
        element.dir = value;
      });
  },
});
