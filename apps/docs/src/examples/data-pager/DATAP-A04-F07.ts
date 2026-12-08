import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F07',
    title: 'Virtual scrolling with pages',
    description:
      'Paging combined with a virtual list; the pager reports the row count of each page.',
    expectedBehavior:
      'Only the visible rows of the page are listed while the count follows the page.',
    controls: [
      {
        name: 'size',
        label: 'Page size',
        type: 'number',
        default: 500,
        min: 50,
        max: 1000,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '5000'],
        ['virtual', true],
        ['page-size', String(values.size)],
        ['page-sizes', '100,500,1000'],
      ]);
      const view = target.ownerDocument.createElement('div');
      view.style.cssText = 'block-size: 6rem; overflow: auto;';
      const list = target.ownerDocument.createElement('div');
      view.append(list);
      target.append(view);
      const draw = () => {
        const rows = pager.state.range?.count ?? 0;
        const { start, end } = pager.visibleRows(view.scrollTop, 24, 96);
        list.style.cssText = `block-size: ${rows * 24}px; padding-block-start: ${start * 24}px; box-sizing: border-box;`;
        list.textContent = `rows ${start + 1}-${end} of ${rows}`;
      };
      view.addEventListener('scroll', draw);
      pager.addEventListener('war-page-rows', draw);
      draw();
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '5000'],
      ['virtual', true],
    ]),
);
