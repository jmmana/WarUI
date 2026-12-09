import { check } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F07',
  'Custom and localized error messages',
  'Leave the field empty to see a custom or a localized message.',
  {
    controls: [check('custom', 'Custom message', true)],
    attributes: [
      ['required', true],
      ['lang', 'es'],
    ],
    properties: (values) =>
      values.custom
        ? { messages: { valueMissing: '{label} is required.' } }
        : {},
  },
);
