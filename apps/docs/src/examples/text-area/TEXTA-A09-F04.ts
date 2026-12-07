import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F04',
    title: 'Dates, times and calendars',
    description:
      'Formats dates, save timestamps, and version history times using `dateFormat`, `calendar`, and `timeZone` in the active locale.',
    expectedBehavior:
      'Selecting a calendar system and time zone updates formatted date metadata and save timestamps.',
    controls: [
      choice('calendar', 'Calendar', 'islamic-umalqura', [
        'gregory',
        'islamic-umalqura',
        'japanese',
        'hebrew',
      ]),
      choice('timeZone', 'Time zone', 'Asia/Riyadh', [
        'UTC',
        'Asia/Riyadh',
        'Asia/Tokyo',
        'America/Bogota',
      ]),
    ],
    render(target, { calendar, timeZone }) {
      const doc = target.ownerDocument;
      const locale =
        calendar === 'islamic-umalqura'
          ? 'ar-SA'
          : calendar === 'japanese'
            ? 'ja-JP'
            : calendar === 'hebrew'
              ? 'he-IL'
              : 'en-US';
      const el = textArea(doc, '', [
        ['label', 'Release notes'],
        ['locale', locale],
        ['calendar', String(calendar)],
        ['time-zone', String(timeZone)],
        ['date', '2026-12-06T12:00:00Z'],
        ['save-state', 'saved'],
        ['saved-at', '2026-12-06T12:00:00Z'],
        ['value', 'Localized schedule entry'],
      ]) as HTMLElement & { formattedDate?: string; weekStart?: number };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `formattedDate: ${el.formattedDate ?? ''} · weekStart day: ${el.weekStart ?? 1}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Release notes'],
      ['locale', 'ar-SA'],
      ['calendar', 'islamic-umalqura'],
      ['time-zone', 'Asia/Riyadh'],
      ['date', '2026-12-06T12:00:00Z'],
    ]),
);
