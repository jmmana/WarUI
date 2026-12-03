import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F03',
    title: 'Time zone aware targets',
    description:
      'An ISO target without an offset is read in the chosen time zone, so every visitor sees the same moment.',
    expectedBehavior:
      'Changing the zone changes the remaining time for the same wall-clock target.',
    controls: [
      choice('timeZone', 'Time zone', 'UTC', [
        'UTC',
        'America/New_York',
        'Asia/Tokyo',
        'Europe/Madrid',
      ]),
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['target', '2030-06-01T09:00:00'],
        ['time-zone', String(values.timeZone)],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Time zone aware targets');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['target', '2030-06-01T09:00:00'],
      ['time-zone', 'America/New_York'],
    ]),
);
