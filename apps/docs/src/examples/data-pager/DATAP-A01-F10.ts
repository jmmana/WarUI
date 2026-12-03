import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F10',
    title: 'Out-of-range correction',
    description:
      'Moves to the last valid page when the data shrinks and reports it.',
    expectedBehavior:
      'On the last page, shrinking the total moves to the new last page and the event is logged.',
    controls: [],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '100'],
        ['page', '10'],
      ]);
      const log = target.ownerDocument.createElement('p');
      pager.addEventListener('war-page-correct', (event) => {
        const { from, to, reason } = (
          event as CustomEvent<{ from: number; to: number; reason: string }>
        ).detail;
        log.textContent =
          'Corrected page ' + from + ' to ' + to + ' (' + reason + ')';
      });
      button(target, 'Shrink to 35 items', () => {
        pager.total = 35;
      });
      target.append(log);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '100'],
      ['page', '10'],
    ]),
);
