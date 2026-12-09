import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F07',
  title: 'Horizontal Alignment',
  description: 'Align the pager at the start, center, end or spread.',
  expected: 'Each button realigns it.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    for (const value of ['start', 'center', 'end', 'between'])
      button(String(value), () => {
        element.align = value;
      });
  },
});
