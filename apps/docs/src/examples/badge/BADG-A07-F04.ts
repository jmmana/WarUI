import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F04',
  title: 'Dates, times and calendars',
  description:
    'With no text, value or count a date is shown with the locale calendar and format. dateFormat passes Intl.DateTimeFormat options, calendar and time-zone pick other calendars and zones; unsupported values fall back to the locale default.',
  expectedBehavior:
    'The shown date changes with the calendar and the time zone.',
  controls: [
    {
      name: 'calendar',
      label: 'Calendar',
      type: 'select',
      default: 'gregory',
      options: [
        { value: 'gregory', label: 'gregory' },
        { value: 'islamic', label: 'islamic' },
        { value: 'buddhist', label: 'buddhist' },
        { value: 'japanese', label: 'japanese' },
      ],
    },
    {
      name: 'timeZone',
      label: 'Time zone',
      type: 'select',
      default: 'UTC',
      options: [
        { value: 'UTC', label: 'UTC' },
        { value: 'Asia/Tokyo', label: 'Asia/Tokyo' },
        { value: 'America/Mexico_City', label: 'America/Mexico_City' },
      ],
    },
  ],
  apiName: 'dateFormat, calendar, timeZone',
  attributes: (v) => [
    ['date', '2026-03-14T23:30:00Z'],
    ['locale', 'en-US'],
    ['calendar', String(v.calendar)],
    ['time-zone', String(v.timeZone)],
  ],
  setup: (el, v) => {
    el.dateFormat = { dateStyle: 'long' };
  },
  readout: (el, v) => [
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
  ],
  sourceAttributes: [
    ['date', '2026-03-14T23:30:00Z'],
    ['calendar', 'islamic'],
    ['time-zone', 'UTC'],
  ],
  sourceExtra: "badge.dateFormat = { dateStyle: 'long' };",
});
