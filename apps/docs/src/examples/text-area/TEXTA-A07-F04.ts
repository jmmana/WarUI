import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F04',
    title: 'Screen-reader announcements',
    description:
      'Announces meaningful changes through a single polite live region, grouping rapid bursts into one message with configurable verbosity.',
    expectedBehavior:
      'Burst announcements group into one log entry; verbosity `off` mutes announcements and `verbose` includes line updates.',
    controls: [
      choice('announceLevel', 'Verbosity', 'brief', ['off', 'brief', 'verbose']),
    ],
    render(target, { announceLevel }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Line 1', [
        ['label', 'Announced notes'],
        ['announce-level', String(announceLevel)],
        ['max-length', 40],
        ['show-count', true],
      ]) as HTMLElement & { announce?: (msg: string) => void };
      const log = readout(doc, 'Trigger a burst or edit lines to see grouped announcements.');
      el.addEventListener('war-text-area-announce', (e) => {
        const d = (e as CustomEvent<{ message: string; level: string }>).detail;
        log.textContent = `[${d.level}] ${d.message}`;
      });
      const bar = actions(doc, [
        {
          label: 'Send burst',
          onClick: () => {
            el.announce?.('Line 2 added');
            el.announce?.('10 characters remaining');
          },
        },
      ]);
      target.append(stack(doc, el, bar, log));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Line 1', [
      ['label', 'Announced notes'],
      ['announce-level', 'verbose'],
      ['max-length', 40],
      ['show-count', true],
    ]),
);
