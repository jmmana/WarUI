import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F17',
  'Rejected input feedback',
  'Type a letter: it is refused, announced and reported.',
  {
    attributes: [
      ['mask', '999-999'],
      ['reject-feedback', true],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-reject', (event) => {
        note.textContent = JSON.stringify((event as CustomEvent).detail);
      });
    },
  },
);
