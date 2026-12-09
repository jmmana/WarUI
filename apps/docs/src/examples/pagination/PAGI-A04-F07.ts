import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F07',
  title: 'Anchor-aware preservation with a custom anchor resolver',
  description: 'resolveAnchor picks which item stays visible.',
  expected: 'With item 47 as the anchor, size 20 lands on page 3.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page', '2'],
  ],
  events: ['war-page-size-change'],
  setup({ element }) {
    element.resolveAnchor = () => 46;
  },
});
