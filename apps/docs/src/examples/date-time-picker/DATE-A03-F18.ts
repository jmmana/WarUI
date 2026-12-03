import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F18',
  title: 'Read-only and disabled states',
  description:
    'Read-only shows the value, stays focusable and hides the clear button; disabled is inert.',
  expectedBehavior:
    'The read-only picker can be focused and its text copied but not edited, never opens the popup and has no clear button. The disabled picker is not focusable and is dimmed.',
  controls: [
    check('readOnly', 'readOnly', true),
    check('disabled', 'disabled', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'readonly',
      type: 'boolean',
      description: 'Show the value, block edits.',
    },
    {
      kind: 'Property',
      name: 'disabled',
      type: 'boolean',
      description: 'Disable the control.',
    },
  ],
  attributes: [
    ['readonly', true],
    ['mode', 'date'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    clearable: true,
    readonly: v.readOnly,
    disabled: v.disabled,
    defaultValue: new Date('2025-03-14T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Try to open popup', () => {
      h.el.show();
      h.log('open = ' + String(h.el.open));
    });
  },
});
