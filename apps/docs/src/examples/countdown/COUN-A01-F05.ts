import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F05',
    title: 'Recurring countdown',
    description:
      'Restarts toward the next occurrence of the target on a data rule such as daily or month-end.',
    expectedBehavior:
      'The countdown always aims at the next occurrence of the chosen rule.',
    controls: [
      choice('repeat', 'Repeat', 'daily', [
        'daily',
        'weekly',
        'monthly',
        'month-end',
        'yearly',
      ]),
    ],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['target', '2026-01-05T09:00:00'],
        ['time-zone', 'UTC'],
        ['repeat', String(values.repeat)],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Recurring countdown');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['target', '2026-01-05T09:00:00'],
      ['repeat', 'weekly'],
    ]),
);
