import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F24',
  title: 'Imperative value API (getValue/setValue/clear)',
  description:
    'getValue, setValue and clear read and change the value from code, with silent and commit options.',
  expectedBehavior:
    'getValue returns the committed value, never uncommitted text. silent suppresses value-input and value-change. On a controlled picker setValue only emits a request and warns. Calling the methods before the element is mounted throws a descriptive error.',
  controls: [
    check('controlled', 'Controlled picker', false),
    check('silent', 'silent', false),
  ],
  api: [
    {
      kind: 'Method',
      name: 'getValue()',
      type: '() => unknown',
      description: 'The committed value.',
    },
    {
      kind: 'Method',
      name: 'setValue(value, { silent, commit })',
      type: '(value, options?) => boolean',
      description: 'Sets the value; commit:false only sets a draft.',
    },
    {
      kind: 'Method',
      name: 'clear({ silent })',
      type: '(options?) => boolean',
      description: 'Empties the value.',
    },
    {
      kind: 'Method',
      name: 'getInputText()',
      type: '() => string',
      description: 'The text in the input.',
    },
  ],
  attributes: [],
  script: 'picker.setValue(new Date(), { silent: true });',
  props: (v) =>
    v.controlled === true ? { value: new Date('2024-03-15T10:30:00Z') } : {},
  setup(h, v) {
    const silent = v.silent === true;
    h.button(
      'setValue(2024-06-01)',
      () => void h.el.setValue(new Date('2024-06-01T08:00:00Z'), { silent }),
    );
    h.button(
      'setValue(…, { commit: false })',
      () =>
        void h.el.setValue(new Date('2024-07-01T08:00:00Z'), { commit: false }),
    );
    h.button('clear()', () => void h.el.clear({ silent }));
    h.button('getInputText()', () =>
      h.log(`inputText = ${JSON.stringify(h.el.getInputText())}`),
    );
    h.button('Call getValue() on an unmounted element', () => {
      (h.doc.createElement('war-date-time-picker') as typeof h.el).getValue();
    });
  },
});
