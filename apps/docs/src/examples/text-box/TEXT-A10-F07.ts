import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F07',
  'Change deferred during composition',
  'With an input method, value-change arrives only when the word is committed.',
  {
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-value-change', (event) => {
        note.textContent = JSON.stringify((event as CustomEvent).detail);
      });
    },
  },
);
