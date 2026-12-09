import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F06',
  title: 'Formatter Callback',
  description: 'infoFormatter receives the range info and returns the text.',
  expected: 'The summary shows the formatter output.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element }) {
    element.infoFormatter = (info: {
      start: number;
      end: number;
      totalItems: number;
    }) => `You are ${Math.round((info.end / info.totalItems) * 100)}% through`;
  },
});
