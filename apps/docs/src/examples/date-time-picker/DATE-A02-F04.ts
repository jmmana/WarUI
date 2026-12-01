import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F04',
  title: 'Month mode',
  description:
    'Picks a calendar month. The popup shows 12 month cells under a year header.',
  expectedBehavior:
    'Twelve month cells appear; the arrows change the year. Selecting a month stores its first instant (periodValue start) or last instant (end) and shows it as yyyy-MM.',
  controls: [
    select('periodValue', 'periodValue', 'start', ['start', 'end']),
    select('locale', 'locale', 'en-US', ['en-US', 'de-DE']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'month'",
      description: 'Month selection.',
    },
    {
      kind: 'Property',
      name: 'periodValue',
      type: "'start' | 'end' | 'range'",
      description: 'Which instant of the period is stored.',
    },
  ],
  attributes: [['mode', 'month']],
  props: (v) => ({
    mode: 'month',
    valueType: 'date',
    locale: v.locale,
    periodValue: v.periodValue,
    defaultValue: new Date('2024-05-17T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
