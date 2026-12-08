import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F15',
  'Locale date mask',
  'US order is month, day, year.',
  {
    attributes: [
      ['mask-type', 'date'],
      ['lang', 'en-US'],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-value-change', (event) => {
        note.textContent =
          'ISO: ' + (field as HTMLElement & { rawValue: string }).rawValue;
      });
    },
  },
);
