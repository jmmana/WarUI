import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F11',
  'Inline buttons',
  'The inline button is a real button with a name and emits war-action.',
  {
    properties: () => ({
      actions: [{ name: 'paste', label: 'Insert today', glyph: '+' }],
    }),
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-action', (event) => {
        note.textContent = JSON.stringify((event as CustomEvent).detail);
      });
    },
  },
);
