import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F04',
    title: 'Dates, times and calendars',
    description:
      'The date attribute formats ISO dates and timestamps in the chip locale with configurable calendar and time-zone attributes, falling back safely on invalid values.',
    expectedBehavior:
      'Switch locale and calendar system to format the release date inside the chip secondary line.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'es-ES', 'ja-JP', 'ar-EG']),
      choice('calendar', 'Calendar', 'gregory', ['gregory', 'japanese', 'islamic', 'hebrew']),
    ],
    render(target, { locale, calendar }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Release'],
        ['locale', String(locale)],
        ['date', '2026-12-04T12:00:00Z'],
        ['calendar', String(calendar)],
        ['time-zone', 'UTC'],
      ]);
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Release'],
      ['locale', 'es-ES'],
      ['date', '2026-12-04T12:00:00Z'],
      ['calendar', 'gregory'],
      ['time-zone', 'UTC'],
    ]),
);
