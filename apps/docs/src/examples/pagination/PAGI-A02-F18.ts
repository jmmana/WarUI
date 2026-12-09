import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F18',
  title: 'Items as Links (URL Generation)',
  description:
    'getPageHref renders real links; plain clicks still page in place.',
  expected: 'Hover to see the URL; open a page in a new tab.',
  attributes: [['total-pages', '20']],
  events: ['war-page-change'],
  setup({ element }) {
    element.getPageHref = (page: number) => `?demoPage=${page}`;
  },
});
