import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F10',
  title: 'Compact label formatting for huge page numbers',
  description:
    'formatPage shortens huge page numbers while names keep the exact value.',
  expected: 'Items read like 13M.',
  attributes: [
    ['total-pages', '25000000'],
    ['page', '12500000'],
  ],
  setup({ element }) {
    element.formatPage = (page: number) =>
      new Intl.NumberFormat('en', { notation: 'compact' }).format(page);
  },
});
