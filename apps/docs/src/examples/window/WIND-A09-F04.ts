import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F04',
  title: 'Dates and calendars',
  description:
    'The opening time is formatted with the locale, calendar and time zone.',
  expected: 'Pick a calendar.',
  controls: [
    {
      name: 'calendar',
      label: 'Calendar',
      type: 'select',
      default: 'buddhist',
      options: [
        { value: 'gregory', label: 'Gregorian' },
        { value: 'buddhist', label: 'Buddhist' },
        { value: 'islamic', label: 'Islamic' },
      ],
    },
  ],
  windows: [
    {
      textAlternative: 'visible',
      height: '240',
      dateFormat: { dateStyle: 'long', timeStyle: 'short' },
    },
  ],
  setup: ({ win, values, button }) => {
    win.calendar = String(values.calendar);
    button('Use UTC', () => {
      win.timeZone = 'UTC';
    });
  },
});
