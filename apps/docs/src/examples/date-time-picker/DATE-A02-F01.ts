import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F01',
  title: 'Date mode (default popup calendar)',
  description:
    'The baseline mode: a text input with a trigger that opens a popup day grid. The value is a Date at midnight of the picked day.',
  expectedBehavior:
    'Clicking the trigger opens a day grid. Selecting a day closes the popup, writes the locale-formatted date into the input and logs one value-change. Escape closes the popup without changing the value. Clearing emits a change with null.',
  controls: [
    select('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP']),
    check('placeholder', 'Placeholder text', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'date' | \u2026",
      description: 'Picker mode; date is the default family member shown here.',
    },
    {
      kind: 'Property',
      name: 'locale',
      type: 'string',
      description: 'Locale used for default formats and names.',
    },
    {
      kind: 'Property',
      name: 'open',
      type: 'boolean',
      description: 'Whether the popup is open.',
    },
    {
      kind: 'Property',
      name: 'placeholder',
      type: 'string',
      description: 'Placeholder text.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['locale', 'en-US'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    locale: v.locale,
    placeholder: v.placeholder === true ? 'Pick a date' : '',
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
    h.button('Clear', () => {
      h.el.clear();
    });
    h.note('format', h.el.getEffectiveFormat());
  },
});
