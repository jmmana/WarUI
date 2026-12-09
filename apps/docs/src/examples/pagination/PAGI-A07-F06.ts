import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F06',
  title: 'Scroll-to-Top on Page Change',
  description: 'Changing the page scrolls the results box back to the top.',
  expected: 'Scroll the list down, then change page.',
  attributes: [['total-items', '95']],
  setup({ doc, element }) {
    const box = doc.createElement('ol');
    box.style.cssText = 'block-size: 10rem; overflow: auto';
    element.before(box);
    const show = () => {
      const { start, end } = element.getRangeInfo();
      box.start = start;
      box.replaceChildren(
        ...Array.from({ length: end - start + 1 }, (_, i) =>
          Object.assign(doc.createElement('li'), {
            textContent: `Row ${start + i}`,
          }),
        ),
      );
      box.scrollTop = 0;
    };
    element.addEventListener('war-change', show);
    queueMicrotask(show);
  },
});
