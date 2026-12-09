import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F19',
  title: 'State persistence and restore',
  description: 'The page and size are saved and restored.',
  expected: 'Change the page, reload, and it is restored.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['persist-key', 'war-docs-pagination-state'],
  ],
  events: ['war-restored', 'war-page-change'],
  setup({ element, button }) {
    button('clearPersistedState()', () => element.clearPersistedState());
  },
});
