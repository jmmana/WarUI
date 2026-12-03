import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F05',
    title: 'Client-side paging',
    description:
      'Slices a local array. The list is re-paged when the data changes.',
    expectedBehavior:
      'The list shows the current page; the data button shrinks the array and the page moves to the last valid one.',
    controls: [],
    render(target, values) {
      const data = Array.from({ length: 42 }, (_, i) => 'Item ' + (i + 1));
      const { pager } = dataPager(target, [['page-size', '10']], {
        items: data,
      });
      const list = target.ownerDocument.createElement('ol');
      const draw = () => {
        list.start = pager.state.range?.first || 1;
        list.replaceChildren(
          ...pager.pageItems.map((text: unknown) =>
            Object.assign(target.ownerDocument.createElement('li'), {
              textContent: String(text),
            }),
          ),
        );
      };
      pager.addEventListener('war-page-changed', draw);
      pager.addEventListener('war-page-correct', () => queueMicrotask(draw));
      button(target, 'Keep 12 items', () => {
        pager.items = data.slice(0, 12);
        queueMicrotask(draw);
      });
      target.append(list);
      draw();
    },
  },
  (frame) => dataPagerSource(frame, [['page-size', '10']]),
);
