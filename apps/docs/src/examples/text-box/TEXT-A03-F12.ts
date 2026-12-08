import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F12',
  'Attached button groups',
  'Buttons in the before and after slots join the field as one group.',
  {
    setup: (field) => {
      for (const [slot, text] of [
        ['before', 'From'],
        ['after', 'Go'],
      ] as const) {
        const b = field.ownerDocument.createElement('war-button');
        b.slot = slot;
        b.textContent = text;
        field.append(b);
      }
    },
  },
);
