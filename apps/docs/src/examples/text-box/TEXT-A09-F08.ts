import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F08',
  'Counter with throttled announcements',
  'The visible counter updates at once; speech waits for a pause.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
      ['announce-delay', '1000'],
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
