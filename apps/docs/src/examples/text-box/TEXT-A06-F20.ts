import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F20',
  'Length events and limit API',
  'war-length-change reports the room left; the button truncates to 5.',
  {
    attributes: [
      ['maxlength', '20'],
      ['default-value', 'Hello world'],
    ],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-length-change', (event) => {
        note.textContent = JSON.stringify((event as CustomEvent).detail);
      });
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'truncate(5)';
        b.addEventListener('click', () => {
          (field as HTMLElement & { truncate(n: number): void }).truncate(5);
        });
        field.after(b);
      }
    },
  },
);
