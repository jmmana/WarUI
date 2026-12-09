import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F16',
  title: 'Unknown or estimated total (server-side mode)',
  description: 'Jumping works without a known total.',
  expected: 'Jump to page 40; the server can then report the real total.',
  attributes: [
    ['show-info', true],
    ['show-quick-jumper', true],
    ['has-more', true],
  ],
  events: ['war-jump', 'war-page-change'],
  setup({ element, button }) {
    button('Server reports 300 items', () => {
      element.totalItems = 300;
      element.hasMore = undefined;
    });
  },
});
