import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F01',
    title: 'Plain JavaScript usage',
    description:
      'The custom element works with attributes and addEventListener.',
    expectedBehavior: 'The element reacts and logs events.',
    controls: [
      {
        name: 'total',
        label: 'total attribute',
        type: 'number',
        default: 95,
        min: 0,
        max: 500,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', String(values.total)]]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener('war-page-changed', (event: Event) => {
        note.textContent = `war-page-changed: page ${(event as CustomEvent<{ page: number }>).detail.page}`;
      });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
