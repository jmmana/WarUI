import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F07',
  title: 'Decade mode',
  description: 'Picks a decade, shown as 1980s.',
  expectedBehavior:
    'The grid shows decades of a century. Selecting 1980s displays 1980s and stores 1980-01-01 (start), 1989-12-31 (end) or {start, end} (range).',
  controls: [
    select('periodValue', 'periodValue', 'start', ['start', 'end', 'range']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'decade'",
      description: 'Decade selection.',
    },
    {
      kind: 'Property',
      name: 'periodValue',
      type: "'start' | 'end' | 'range'",
      description: 'Stored value shape.',
    },
    {
      kind: 'Property',
      name: 'decadeLabelFormatter',
      type: '(startYear) => string',
      description: 'Custom labels.',
    },
  ],
  attributes: [['mode', 'decade']],
  props: (v) => ({
    mode: 'decade',
    valueType: 'date',
    periodValue: v.periodValue,
    defaultValue: new Date('1985-01-01T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
    h.button('Select the 2010s', () => {
      h.el.selectPeriod(new Date('2014-06-01T00:00:00Z'));
    });
  },
});
