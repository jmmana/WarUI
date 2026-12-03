import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F17',
  title: 'Read-only input with popup-only selection',
  description:
    'The input cannot be edited by typing; the popup is the only way to change the value.',
  expectedBehavior:
    'Keystrokes do not edit the text. Enter, Space or Alt+ArrowDown opens the popup (and a click when openOnInputClick is on); a selection fills the input.',
  controls: [
    check('inputEditable', 'inputEditable', false),
    check('openOnInputClick', 'openOnInputClick', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'inputEditable',
      type: 'boolean',
      description: 'Allow typing.',
    },
    {
      kind: 'Property',
      name: 'openOnInputClick',
      type: 'boolean',
      description: 'Open the popup on click.',
    },
    {
      kind: 'Property',
      name: 'openOnKey',
      type: 'boolean',
      description: 'Enter, Space and Alt+ArrowDown open it.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['input-editable', true],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputEditable: v.inputEditable,
    openOnInputClick: v.openOnInputClick,
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
