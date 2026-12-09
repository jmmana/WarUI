import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F01',
  title: 'Typed pageChange event',
  description: 'war-page-change carries page, previousPage and the source.',
  expected: 'Clicks report source click; the button reports api.',
  attributes: [['total-items', '95']],
  events: ['war-page-change'],
  setup({ element, button }) {
    button('next()', () => element.next());
  },
});
