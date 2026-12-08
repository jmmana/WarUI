import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F16',
  'Announcements near the limit',
  'From 9 of 10 characters a screen reader hears what is left.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
      ['announce-delay', '300'],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      const read = () => {
        note.textContent =
          'announced: ' +
          (field.shadowRoot?.querySelector('[part=announcer]')?.textContent ??
            '');
      };
      field.addEventListener('war-input', () => setTimeout(read, 1600));
    },
  },
);
