import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F10',
    title: 'Test hooks and stable selectors',
    description:
      'data-testid reaches every part; getState() and eventLog give snapshots.',
    expectedBehavior: 'The snapshot and log update.',
    controls: [],
    render(target) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['data-testid', 'orders'],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      button(target, 'Next page', () => {
        pager.next();
        const events = (pager.eventLog as { type: string }[]).map(
          (e) => e.type,
        );
        note.textContent = `${JSON.stringify(pager.getState())} | ${events.slice(-3).join(', ')}`;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['data-testid', 'orders'],
    ]),
);
