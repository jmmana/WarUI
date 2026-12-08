import { auditTextBox } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F21',
  'Accessibility audit',
  'auditTextBox() lists what is wrong: this field only has a placeholder.',
  {
    attributes: [
      ['label', ''],
      ['placeholder', 'Search'],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      void (
        field as HTMLElement & { updateComplete: Promise<unknown> }
      ).updateComplete.then(() => {
        note.textContent = auditTextBox(field).join(' ');
      });
    },
  },
);
