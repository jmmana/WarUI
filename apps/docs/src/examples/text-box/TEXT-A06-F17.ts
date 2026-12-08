import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F17',
  'Debounced, localised announcements',
  'One Spanish message after typing pauses, with plural forms.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
      ['lang', 'es'],
      ['announce-delay', '1500'],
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
