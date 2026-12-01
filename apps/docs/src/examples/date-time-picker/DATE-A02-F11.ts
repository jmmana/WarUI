import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F11',
  title: 'Period value semantics (start, end, range)',
  description:
    'Period modes store the first instant, the last instant or a {start, end} range of the chosen period.',
  expectedBehavior:
    'A JSON panel shows the emitted value per selection. start gives the first millisecond of the period, end the last millisecond, and range an object with both. Switching the value type changes the representation of the same instants.',
  controls: [
    select('mode', 'mode', 'month', [
      'week',
      'month',
      'quarter',
      'year',
      'decade',
    ]),
    select('periodValue', 'periodValue', 'range', ['start', 'end', 'range']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'periodValue',
      type: "'start' | 'end' | 'range'",
      description: 'Stored value shape.',
    },
    {
      kind: 'Property',
      name: 'selectPeriod(date)',
      type: '(Date) => boolean',
      description: 'Selects the period containing a date.',
    },
  ],
  attributes: [
    ['mode', 'month'],
    ['period-value', 'range'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    periodValue: v.periodValue,
  }),
  setup(h, v) {
    h.button('Select the period of 2024-02-10', () => {
      h.el.selectPeriod(new Date('2024-02-10T12:00:00Z'));
    });
    h.button('Select the period of 2024-07-04', () => {
      h.el.selectPeriod(new Date('2024-07-04T12:00:00Z'));
    });
  },
});
