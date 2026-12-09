import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F21',
  title: 'Theming Tokens and Custom Item Rendering',
  description:
    'CSS tokens restyle the pager and renderItemContent redraws items.',
  expected: 'Round items with custom page labels.',
  attributes: [['total-items', '95']],
  setup({ element }) {
    element.style.setProperty('--war-pagination-radius', '1.5rem');
    element.style.setProperty('--war-control-block-size', '3rem');
    element.renderItemContent = (item: { type: string; page?: number }) =>
      item.type === 'page'
        ? `P${item.page}`
        : item.type === 'previous'
          ? '◀'
          : '▶';
  },
});
