import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F20',
  title: 'Runtime mode switching with value coercion',
  description:
    'Changing mode at runtime re-expresses the value for the new mode.',
  expectedBehavior:
    'Switching a date value 2025-09-17 to month with truncate gives 2025-09-01 and emits one change. clear empties the value. keep retains the instant and only changes the display. A war-mode-change event reports the switch.',
  controls: [
    select('coerceOnModeChange', 'coerceOnModeChange', 'truncate', [
      'truncate',
      'clear',
      'keep',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: 'PickerMode',
      description: 'Current mode; settable at runtime.',
    },
    {
      kind: 'Property',
      name: 'coerceOnModeChange',
      type: "'truncate' | 'clear' | 'keep'",
      description: 'Value handling on a switch.',
    },
    {
      kind: 'Event',
      name: 'war-mode-change',
      type: '{ mode, previousMode, value }',
      description: 'Mode changed.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['coerce-on-mode-change', 'truncate'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    coerceOnModeChange: v.coerceOnModeChange,
    defaultValue: new Date('2025-09-17T00:00:00Z'),
  }),
  setup(h, v) {
    for (const mode of ['date', 'week', 'month', 'quarter', 'year'] as const)
      h.button('mode = ' + mode, () => {
        h.el.mode = mode;
      });
  },
  describe: (h) => 'mode = ' + h.el.mode,
});
