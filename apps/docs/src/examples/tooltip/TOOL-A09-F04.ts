import { check, choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F04',
  title: 'Dates, times and calendars',
  description:
    'Dates follow the locale, calendar and time zone, as absolute or relative text, and are spoken in full.',
  expectedBehavior:
    'Change the calendar and time zone: the same moment is written in another calendar or on another day.',
  controls: [
    choice('calendar', 'Calendar', 'islamic-umalqura', [
      'gregory',
      'islamic-umalqura',
      'buddhist',
      'japanese',
    ]),
    choice('timeZone', 'Time zone', 'UTC', [
      'UTC',
      'Asia/Tokyo',
      'America/Bogota',
    ]),
    check('relative', 'Relative', false),
  ],
  render(target, { calendar, timeZone, relative }) {
    const { button, tip } = demo(target);
    tip(button('Release'), {
      value:
        relative === true
          ? Date.now() + 86_400_000
          : Date.UTC(2024, 2, 5, 23, 30),
      format: 'date',
      locale: 'ar-SA',
      calendar: String(calendar),
      timeZone: String(timeZone),
      relativeDate: relative === true,
      open: true,
    });
  },
  source: '<button>Release</button>',
  attributes: [
    ['value', '1709681400000'],
    ['format', 'date'],
    ['locale', 'ar-SA'],
    ['calendar', 'islamic-umalqura'],
    ['time-zone', 'UTC'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'calendar',
      type: 'string',
      description:
        'Calendar of dates; unsupported values fall back to the locale calendar.',
    },
  ],
});
