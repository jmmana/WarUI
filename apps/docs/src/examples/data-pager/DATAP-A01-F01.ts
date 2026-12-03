import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F01',
    title: 'Page and page size',
    description:
      'Tracks the current page and page size. Values outside the valid range are clamped.',
    expectedBehavior:
      'Use the buttons or the size select; the status shows the page, size and item range. Page 99 snaps to the last page.',
    controls: [],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['page-size', '10'],
      ]);
      button(target, 'Go to page 99', () => pager.goTo(99));
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['page-size', '10'],
    ]),
);
