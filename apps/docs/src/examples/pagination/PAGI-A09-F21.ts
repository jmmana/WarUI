import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F21',
  title: 'Custom formatter hooks',
  description:
    'Formatter hooks control summary, pages, options and announcements.',
  expected: 'Every piece of text shows its hook.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
  ],
  events: ['war-announce'],
  setup({ element }) {
    element.infoFormatter = (info: { start: number; end: number }) =>
      `#${info.start} to #${info.end}`;
    element.formatPage = (page: number) => `p${page}`;
    element.formatPageSizeOption = (size: number) => `${size} per page`;
    element.announceFormatter = (info: { page: number }) =>
      `Page ${info.page} ready`;
  },
});
