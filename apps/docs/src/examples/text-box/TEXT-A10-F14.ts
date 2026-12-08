import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F14',
  'Locale number mask',
  'German format: grouping on blur, plain digits on focus.',
  {
    attributes: [
      ['mask-type', 'number'],
      ['lang', 'de-DE'],
      ['default-value', '1234567,5'],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-change', (event) => {
        note.textContent =
          'canonical: ' +
          (field as HTMLElement & { rawValue: string }).rawValue;
      });
    },
  },
);
