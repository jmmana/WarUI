import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F04',
    title: 'Dates, times and calendars',
    description:
      'Formats dates and times in the active locale, calendar system (Gregorian, Hijri, Japanese, Hebrew) and time zone for both the copied value and status.',
    expectedBehavior:
      'Select a calendar and time zone, then click Copy to copy the localized date.',
    controls: [
      choice('calendar', 'Calendar', 'islamic', [
        'gregory',
        'islamic',
        'japanese',
        'hebrew',
      ]),
      choice('timeZone', 'Time zone', 'Asia/Riyadh', [
        'UTC',
        'Asia/Riyadh',
        'America/New_York',
        'Asia/Tokyo',
      ]),
    ],
    render(target, { calendar, timeZone }) {
      const cal = String(calendar);
      const locale =
        cal === 'islamic'
          ? 'ar-SA'
          : cal === 'japanese'
            ? 'ja-JP'
            : cal === 'hebrew'
              ? 'he-IL'
              : 'en-US';
      const el = copyButton(target, 'Copy date', [
        ['locale', locale],
        ['date', '2026-12-04T12:00:00Z'],
        ['calendar', cal],
        ['time-zone', String(timeZone)],
      ]) as HTMLElement & { formattedDate?: string };
      const note = target.ownerDocument.createElement('p');
      void Promise.resolve().then(() => {
        note.textContent = `Formatted date: ${el.formattedDate ?? ''}`;
      });
      target.append(note);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy date', [
      ['locale', 'ar-SA'],
      ['date', '2026-12-04T12:00:00Z'],
      ['calendar', 'islamic'],
      ['time-zone', 'Asia/Riyadh'],
    ]),
);
