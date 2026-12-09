import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F12',
    title: 'Descriptions of change over time',
    description: 'describeChanges() says what the last change did.',
    expectedBehavior: 'A summary of the change appears and is announced.',
    controls: [],
    render(target) {
      const { pager } = dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener('war-page-changed', () => {
        note.textContent = String(pager.describeChanges());
      });
      button(target, 'Next page', () => pager.next());
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
