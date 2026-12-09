import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F13',
  title: 'Debounced navigation and page-size input',
  description: 'Rapid user navigation is applied once, after a pause.',
  expected: 'Click several pages quickly: one change is reported.',
  attributes: [
    ['total-items', '95'],
    ['debounce', '600'],
  ],
  events: ['war-page-change'],
  setup({ element, button }) {
    button('flush()', () => element.flush());
    button('cancelPending()', () => element.cancelPending());
  },
});
