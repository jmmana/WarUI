import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F04',
    title: 'Dates, times and calendars',
    description:
      'eta shows an expected time as an absolute date (with calendar and time zone) or relative; invalid dates are skipped.',
    expectedBehavior:
      'Switching the mode changes "Expected ..." between a date and "in 5 minutes".',
    controls: [
      choice('eta-mode', 'Mode', 'relative', ['absolute', 'relative']),
      choice('calendar', 'Calendar', 'gregory', [
        'gregory',
        'buddhist',
        'japanese',
      ]),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['eta', new Date(Date.now() + 5 * 60_000).toISOString()],
        ['eta-mode', String(v['eta-mode'])],
        ['calendar', String(v.calendar)],
        ['time-zone', 'UTC'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['eta', '2026-12-31T20:00:00Z'],
      ['eta-mode', 'absolute'],
      ['calendar', 'buddhist'],
    ]),
);
