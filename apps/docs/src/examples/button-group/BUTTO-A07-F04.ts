import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['', [['data-date', '2026-03-01T12:00:00Z'], ['value', '2026-03-01']]],
  ['', [['data-date', '2026-06-15T12:00:00Z'], ['value', '2026-06-15']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F04',
    title: 'Dates, times and calendars',
    description:
      'Date buttons and selected state summaries format dates in the active locale, calendar system and time zone, with safe fallbacks for invalid inputs.',
    expectedBehavior:
      'Switch calendar and time zone to format both the date buttons and the selected state readout.',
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
      const doc = target.ownerDocument;
      const locale = calendar === 'islamic' ? 'ar-SA' : calendar === 'japanese' ? 'ja-JP' : 'en-US';
      const group = richGroup(doc, buttons, [
        ['label', 'Release dates'],
        ['mode', 'single'],
        ['default-value', '2026-03-01'],
        ['locale', locale],
        ['calendar', String(calendar)],
        ['time-zone', String(timeZone)],
      ]) as HTMLElement & { formattedSelected?: string[] };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      const refresh = () => {
        out.textContent = `Formatted selected: ${JSON.stringify(group.formattedSelected ?? [])}`;
      };
      group.addEventListener('war-change', refresh);
      target.append(group, out);
      void Promise.resolve().then(refresh);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Release dates'],
      ['mode', 'single'],
      ['default-value', '2026-03-01'],
      ['locale', 'ar-SA'],
      ['calendar', 'islamic'],
      ['time-zone', 'Asia/Riyadh'],
    ]),
);
