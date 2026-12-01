import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F18',
  title: 'Time granularity: seconds, steps, 12/24h',
  description: 'Control which time columns appear and at which step.',
  expectedBehavior:
    'The minute column lists only multiples of minuteStep. Enabling showSeconds adds a seconds column and extends the format with ss. hourCycle h12 adds an AM/PM column.',
  controls: [
    select('minuteStep', 'minuteStep', '15', ['1', '5', '15', '30']),
    check('showSeconds', 'showSeconds', false),
    select('hourCycle', 'hourCycle', 'h23', ['h23', 'h12']),
    select('secondStep', 'secondStep', '1', ['1', '10', '15']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'minuteStep',
      type: 'number',
      description: 'Minute step.',
    },
    {
      kind: 'Property',
      name: 'secondStep',
      type: 'number',
      description: 'Second step.',
    },
    {
      kind: 'Property',
      name: 'showSeconds',
      type: 'boolean',
      description: 'Show a seconds column.',
    },
    {
      kind: 'Property',
      name: 'hourCycle',
      type: "'h12' | 'h23'",
      description: 'Clock style.',
    },
  ],
  attributes: [
    ['mode', 'time'],
    ['minute-step', '15'],
  ],
  props: (v) => ({
    mode: 'time',
    valueType: 'date',
    display: 'inline',
    minuteStep: Number(v.minuteStep),
    secondStep: Number(v.secondStep),
    showSeconds: v.showSeconds,
    hourCycle: v.hourCycle,
    defaultValue: new Date('2024-03-15T09:00:00Z'),
  }),
});
