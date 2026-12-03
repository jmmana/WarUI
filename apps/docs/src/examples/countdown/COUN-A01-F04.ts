import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F04',
    title: 'Server time synchronisation',
    description:
      'The app supplies the server time; the difference to the local clock is applied live so a wrong device clock does not matter.',
    expectedBehavior:
      'Changing the offset shifts the remaining time immediately.',
    controls: [
      {
        name: 'offset',
        label: 'Offset (s)',
        type: 'number',
        default: 0,
        min: -3600,
        max: 3600,
      } as const,
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['target', new Date(Date.now() + 600_000).toISOString()],
        ['offset', String(Number(values.offset) * 1000)],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Server time synchronisation');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['target', '2030-01-01T00:00:00Z'],
      ['server-time', '1893456000000'],
    ]),
);
