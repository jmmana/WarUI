import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F21',
  title: 'Programmatic API and opt-in persistence',
  description:
    'setPageSize, jump and focusQuickJumper, with opt-in persistence.',
  expected: 'Reload the page: the last page and size come back.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
    ['persist-key', 'war-docs-pagination-size'],
  ],
  events: ['war-page-change', 'war-page-size-change', 'war-restored'],
  setup({ element, button }) {
    button('Size 20', () => element.setPageSize(20));
    button('Jump to 3', () => element.jump('3'));
    button('Focus jumper', () => element.focusQuickJumper());
    button('Forget saved state', () => element.clearPersistedState());
  },
});
