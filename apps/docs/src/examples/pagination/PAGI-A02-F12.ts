import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F12',
  title: 'Unknown Total Page Count',
  description:
    'With an unknown page count, Next stays active while has-more is true.',
  expected: 'Report the end to disable Next.',
  attributes: [
    ['has-more', true],
    ['variant', 'compact'],
  ],
  setup({ element, button }) {
    button('No more pages', () => {
      element.hasMore = false;
    });
  },
});
