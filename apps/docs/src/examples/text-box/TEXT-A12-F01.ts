import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F01',
  'Native-owned value',
  'Typing changes the native input; the host reads value only when it needs it.',
  {
    setup: (field) => {
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'Read value';
        b.addEventListener('click', () => {
          field.ownerDocument.defaultView!.alert(
            (field as HTMLElement & { value: string }).value,
          );
        });
        field.after(b);
      }
    },
  },
);
