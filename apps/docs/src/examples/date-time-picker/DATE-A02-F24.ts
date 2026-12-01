import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F24',
  title: 'User-switchable granularity (allowedModes)',
  description:
    'A segmented control lets the user switch between the allowed modes.',
  expectedBehavior:
    'The switcher lists exactly the allowed modes. Choosing one changes the views and coerces the value per coerceOnModeChange. Setting a mode that is not allowed is refused with a warning.',
  controls: [
    check('date', 'date', true),
    check('week', 'week', true),
    check('month', 'month', true),
    check('quarter', 'quarter', true),
    check('year', 'year', true),
    select('coerceOnModeChange', 'coerceOnModeChange', 'truncate', [
      'truncate',
      'clear',
      'keep',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'allowedModes',
      type: 'PickerMode[]',
      description: 'Modes the user can switch between.',
    },
    {
      kind: 'Property',
      name: 'showModeSwitcher',
      type: 'boolean',
      description: 'Hide the switcher with false.',
    },
    {
      kind: 'Property',
      name: 'setMode(mode)',
      type: '(PickerMode) => boolean',
      description: 'Switch programmatically; false if not allowed.',
    },
  ],
  attributes: [
    ['allowed-modes', 'date,week,month,quarter,year'],
    ['display', 'inline'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    display: 'inline',
    coerceOnModeChange: v.coerceOnModeChange,
    allowedModes: (
      ['date', 'week', 'month', 'quarter', 'year'] as const
    ).filter((m) => v[m] === true),
    defaultValue: new Date('2025-09-17T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('setMode("decade") (not allowed)', () => {
      h.log('setMode(decade) → ' + String(h.el.setMode('decade')));
    });
  },
  describe: (h) => 'mode = ' + h.el.mode,
});
