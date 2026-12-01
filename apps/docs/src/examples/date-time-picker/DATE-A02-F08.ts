import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F08',
  title: 'Week mode',
  description:
    'Picks a whole week. The stored value is the week start, end or a range.',
  expectedBehavior:
    'Clicking a day selects its whole week; the row stays highlighted. weekStartsOn changes the first column and showWeekNumbers adds a week-number column. The input shows YYYY-Www.',
  controls: [
    select('weekStartsOn', 'weekStartsOn', 'monday', ['monday', 'sunday']),
    check('showWeekNumbers', 'showWeekNumbers', true),
    select('periodValue', 'periodValue', 'start', ['start', 'range']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'week'",
      description: 'Week selection.',
    },
    {
      kind: 'Property',
      name: 'weekStartsOn',
      type: 'number',
      description: '0 = Sunday \u2026 6 = Saturday.',
    },
    {
      kind: 'Property',
      name: 'showWeekNumbers',
      type: 'boolean',
      description: 'Show a week-number column.',
    },
  ],
  attributes: [
    ['mode', 'week'],
    ['show-week-numbers', true],
  ],
  props: (v) => ({
    mode: 'week',
    valueType: 'date',
    locale: 'en-GB',
    weekNumbering: 'custom',
    weekStartsOn: v.weekStartsOn === 'sunday' ? 0 : 1,
    showWeekNumbers: v.showWeekNumbers,
    periodValue: v.periodValue,
    defaultValue: new Date('2024-05-15T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
