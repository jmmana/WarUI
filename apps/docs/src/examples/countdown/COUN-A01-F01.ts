import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F01',
    title: 'Countdown to a date and time',
    description:
      'Counts down to an ISO date, timestamp or Date and raises war-finish at zero.',
    expectedBehavior:
      'Choosing a distance changes the remaining time; reaching zero sets the finished state.',
    controls: [
      choice('minutes', 'Minutes from now', '5', ['1', '5', '60', '1440']),
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        [
          'target',
          new Date(Date.now() + Number(values.minutes) * 60_000).toISOString(),
        ],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Countdown to a date and time');
      target.replaceChildren(el);
    },
  },
  (frame) => countdownSource(frame, '', [['target', '2030-01-01T00:00:00Z']]),
);
