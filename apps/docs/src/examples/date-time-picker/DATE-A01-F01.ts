import { check, pickerExample, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F01',
  title: 'Uncontrolled mode with defaultValue',
  description:
    'The picker owns its value. defaultValue seeds it once; later changes to defaultValue do not touch the display.',
  expectedBehavior:
    'The input shows the default value on mount. Typing a new date updates the value and logs one value-change per commit. Changing defaultValue afterwards leaves the displayed value as it is. With no default the picker starts empty (null).',
  controls: [
    text('defaultValue', 'defaultValue', '2024-03-15T10:30:00Z'),
    check('empty', 'Omit defaultValue', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'defaultValue',
      type: 'unknown',
      description:
        'Initial value of an uncontrolled picker. Read once; later changes are ignored.',
    },
    {
      kind: 'Event',
      name: 'war-value-change',
      type: 'CustomEvent<{ value, previousValue, source }>',
      description: 'Fires on each committed user change.',
    },
    {
      kind: 'Method',
      name: 'getValue()',
      type: '() => unknown',
      description: 'The committed value.',
    },
  ],
  attributes: [['default-value', '2024-03-15T10:30:00Z']],
  props: (v) =>
    v.empty === true ? {} : { defaultValue: String(v.defaultValue) },
  setup(h) {
    h.button('Change defaultValue to 2000-01-01', () => {
      h.el.defaultValue = '2000-01-01T00:00:00Z';
      h.log('defaultValue changed; the display keeps its value');
    });
  },
});
