import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F23',
  title: 'Mobile and virtual keyboard input hints',
  description:
    'inputmode, enterkeyhint and autocomplete reach the underlying input.',
  expectedBehavior:
    'The inspector shows the attributes rendered on the input and they match the selected controls.',
  controls: [
    select('inputModeHint', 'inputModeHint', 'numeric', [
      'numeric',
      'text',
      'none',
    ]),
    select('enterKeyHint', 'enterKeyHint', 'done', ['done', 'next', 'go']),
    select('autocomplete', 'autocomplete', 'off', ['off', 'bday', 'on']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'inputModeHint',
      type: "'numeric' | 'text' | 'none'",
      description: 'Virtual keyboard type.',
    },
    {
      kind: 'Property',
      name: 'enterKeyHint',
      type: 'string',
      description: 'Enter key label.',
    },
    {
      kind: 'Property',
      name: 'autocomplete',
      type: 'string',
      description: 'Autofill hint.',
    },
  ],
  attributes: [
    ['input-mode-hint', 'numeric'],
    ['enter-key-hint', 'done'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputModeHint: v.inputModeHint,
    enterKeyHint: v.enterKeyHint,
    autocomplete: v.autocomplete,
  }),
  setup(h, v) {
    const out = h.doc.createElement('pre');
    const show = (): void => {
      const i = h.el.shadowRoot?.querySelector('input');
      out.textContent = ['inputmode', 'enterkeyhint', 'autocomplete']
        .map((a) => a + ' = ' + String(i?.getAttribute(a)))
        .join('\n');
    };
    h.toolbar.append(out);
    h.button('Inspect attributes', show);
    show();
  },
});
