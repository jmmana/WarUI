import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F05',
  title: 'Card View Pagination with Responsive Page Size',
  description: 'The page size follows how many cards fit in a row.',
  expected: 'Change the width: two rows of cards stay on screen.',
  attributes: [
    ['total-items', '48'],
    ['page-size', '8'],
    ['show-info', true],
  ],
  events: ['war-page-size-change'],
  setup({ doc, element, button }) {
    const cards = doc.createElement('div');
    cards.style.cssText =
      'display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: 0.5rem';
    element.before(cards);
    const show = () => {
      const { start, end } = element.getRangeInfo();
      cards.replaceChildren(
        ...Array.from({ length: end - start + 1 }, (_, i) =>
          Object.assign(doc.createElement('article'), {
            textContent: `Card ${start + i}`,
            style: 'border: 1px solid; padding: 1rem',
          }),
        ),
      );
    };
    element.addEventListener('war-change', show);
    const fit = (width: string) => {
      cards.style.maxInlineSize = width;
      const columns = Math.max(1, Math.floor(parseInt(width, 10) / 8.5));
      element.setPageSize(columns * 2);
      show();
    };
    for (const width of ['18rem', '35rem'])
      button(`Width ${width}`, () => fit(width));
    queueMicrotask(show);
  },
});
