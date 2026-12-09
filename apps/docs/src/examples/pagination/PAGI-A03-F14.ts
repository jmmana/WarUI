import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F14',
  title: 'Page-Size Changer Presentation Styles',
  description: 'The page size changer as a menu or a button group.',
  expected: 'Each button switches the presentation.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page-size-options', '10,20,50'],
  ],
  setup({ element, button }) {
    for (const value of ['select', 'buttons'])
      button(String(value), () => {
        element.sizeSelectorStyle = value;
      });
  },
});
