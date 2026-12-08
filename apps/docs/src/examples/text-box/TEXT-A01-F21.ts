import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F21',
  'Warning when switching controlled mode',
  'Press the button: assigning undefined to a controlled field warns once in the console and keeps the text.',
  {
    properties: () => ({ value: 'Controlled' }),
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'Switch to uncontrolled';
        b.addEventListener('click', () => {
          (field as HTMLElement & { value: string }).value =
            undefined as unknown as string;
          note.textContent =
            'value kept: ' + (field as HTMLElement & { value: string }).value;
        });
        field.after(b);
      }
    },
  },
);
