import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F19',
  title: 'Custom Item Renderer Function',
  description: 'renderItemContent returns the content of every item.',
  expected: 'Pages are drawn as circled labels.',
  attributes: [['total-pages', '6']],
  setup({ element }) {
    element.renderItemContent = (item: { type: string; page?: number }) =>
      item.type === 'page' ? `(${item.page})` : item.type;
  },
});
