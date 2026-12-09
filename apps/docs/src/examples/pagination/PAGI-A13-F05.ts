import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F05',
  title: 'Truncation Algorithm Visualizer',
  description: 'See how truncation changes as page and counts change.',
  expected: 'Step the page and vary the counts.',
  attributes: [['total-pages', '20']],
  setup({ element, log, button }) {
    const show = () =>
      log(
        element.items
          .map((item: { type: string; page?: number }) =>
            item.type === 'page' ? item.page : item.type,
          )
          .join(' | '),
      );
    element.addEventListener('war-page-change', show);
    for (const count of [0, 1, 2]) {
      button(`siblings ${count}`, () => {
        element.siblingCount = count;
        void element.updateComplete.then(show);
      });
      button(`boundary ${count}`, () => {
        element.boundaryCount = count;
        void element.updateComplete.then(show);
      });
    }
  },
});
