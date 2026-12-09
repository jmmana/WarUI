import {
  button,
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F08',
    title: 'Typed API and events',
    description:
      'Events are typed CustomEvents; the detail of each one can be inspected.',
    expectedBehavior: 'The event detail type is shown.',
    controls: [
      choice('event', 'Event', 'war-page-changed', [
        'war-page-changed',
        'war-page-change',
        'war-pagechange',
      ]),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener(String(values.event), (event: Event) => {
        const detail = (event as CustomEvent<Record<string, unknown>>).detail;
        note.textContent = Object.entries(detail)
          .map(([key, value]) => `${key}: ${typeof value}`)
          .join(', ');
      });
      button(target, 'Next page', () => pager.next());
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
