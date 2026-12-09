import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F05',
  title: 'Accessible ellipsis and truncation semantics',
  description:
    'Static ellipses read as the hidden range; clickable ones are named buttons.',
  expected: 'Screen readers hear "Pages 2 to 8".',
  attributes: [
    ['total-pages', '20'],
    ['page', '10'],
  ],
  setup({ element, button }) {
    for (const value of ['none', 'jump', 'menu'])
      button(String(value), () => {
        element.ellipsisAction = value;
      });
  },
});
