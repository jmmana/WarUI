import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F12',
  'Combining marks and normalisation',
  'NFC joins a letter and its accent into one stored code point.',
  {
    attributes: [
      ['unicode-form', 'NFC'],
      ['counter', 'used'],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-value-change', (event) => {
        note.textContent =
          'code points: ' +
          Array.from((event as CustomEvent).detail.value).length;
      });
    },
  },
);
