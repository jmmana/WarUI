import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F16',
  'Native digits',
  'Type Arabic-Indic digits: 0-9 are stored.',
  {
    attributes: [
      ['normalize-digits', true],
      ['default-value', ''],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-value-change', (event) => {
        note.textContent = JSON.stringify((event as CustomEvent).detail);
      });
    },
  },
);
