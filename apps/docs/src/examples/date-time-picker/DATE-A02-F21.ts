import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F21',
  title: 'Week numbering systems',
  description: 'Week numbers follow ISO, US or custom rules.',
  expectedBehavior:
    'The week-number column updates live. 2024-12-30 is ISO week 2025-W01 while the US system numbers it as week 1 of 2025 starting on Sunday. A custom system takes weekStartsOn and minimalDaysInFirstWeek.',
  controls: [
    select('weekNumbering', 'weekNumbering', 'iso', ['iso', 'us', 'custom']),
    select('weekStartsOn', 'weekStartsOn (custom)', '1', ['0', '1', '6']),
    select('minimalDaysInFirstWeek', 'minimalDaysInFirstWeek (custom)', '4', [
      '1',
      '4',
      '7',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'weekNumbering',
      type: "'iso' | 'us' | 'locale' | 'custom'",
      description: 'Week system.',
    },
    {
      kind: 'Property',
      name: 'weekStartsOn',
      type: 'number',
      description: 'First weekday for custom.',
    },
    {
      kind: 'Property',
      name: 'minimalDaysInFirstWeek',
      type: 'number',
      description: 'Days that make week 1.',
    },
  ],
  attributes: [
    ['mode', 'week'],
    ['week-numbering', 'iso'],
    ['show-week-numbers', true],
  ],
  props: (v) => ({
    mode: 'week',
    valueType: 'date',
    display: 'inline',
    showWeekNumbers: true,
    weekNumbering: v.weekNumbering,
    weekStartsOn: Number(v.weekStartsOn),
    minimalDaysInFirstWeek: Number(v.minimalDaysInFirstWeek),
    defaultValue: new Date('2024-12-30T00:00:00Z'),
  }),
});
