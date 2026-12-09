import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F20',
  title: 'Responsive layout and placement',
  description: 'layout orders the parts, and they wrap when space runs out.',
  expected: 'Reorder the parts or narrow the host to see them wrap.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
  ],
  setup({ element, button }) {
    button('Pager first', () => {
      element.layout = 'pager,size,jumper,info';
    });
    button('Default order', () => {
      element.layout = 'info,size,pager,jumper';
    });
    button('Narrow', () => {
      element.style.maxInlineSize = '18rem';
    });
  },
});
