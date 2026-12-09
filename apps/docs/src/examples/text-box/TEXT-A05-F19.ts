import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F19',
  'Masking with IME input',
  'The mask waits until composition ends, so Japanese or mobile keyboards are not interrupted.',
  {
    attributes: [['mask', '999-999']],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-value-change', (event) => {
        note.textContent = JSON.stringify((event as CustomEvent).detail);
      });
    },
  },
);
