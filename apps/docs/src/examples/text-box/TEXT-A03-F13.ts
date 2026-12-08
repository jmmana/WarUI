import type { WarTextBox } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F13',
  'Slot-based custom adornments',
  'A custom button in the suffix slot works next to the input.',
  {
    attributes: [['default-value', 'Slotted']],
    setup(field) {
      const button = field.ownerDocument.createElement('war-button');
      button.slot = 'suffix';
      button.textContent = 'Go';
      button.addEventListener('click', () =>
        (field as WarTextBox).setValue('clicked'),
      );
      field.append(button);
    },
  },
);
