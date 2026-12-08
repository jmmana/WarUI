import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F15',
  'Compose and order actions',
  'Actions render by their order next to the clear button.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'text'],
    ],
    properties: () => ({
      actions: [
        { name: 'third', label: 'Third', glyph: '3', order: 3 },
        { name: 'first', label: 'First', glyph: '1', order: 1 },
        { name: 'second', label: 'Second', glyph: '2', order: 2 },
      ],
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
