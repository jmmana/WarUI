import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'One polite live region announces changes; announce-level sets the verbosity.',
    expectedBehavior: 'Each change adds a message to the log.',
    controls: [
      choice('level', 'Verbosity', 'polite', ['polite', 'verbose', 'off']),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['announce-level', String(values.level)],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener('war-announce', (event: Event) => {
        note.textContent = `announced: ${(event as CustomEvent<{ message: string }>).detail.message}`;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['announce-level', 'verbose'],
    ]),
);
