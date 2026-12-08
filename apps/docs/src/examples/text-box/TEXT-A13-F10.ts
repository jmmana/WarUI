import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F10',
  'Imperative handle',
  'Focus, select and clear are methods of the element.',
  {
    attributes: [['default-value', 'Handle']],
    setup: (field) => {
      const el = field as HTMLElement & { select(): void; clear(): void };
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'clear()';
        b.addEventListener('click', () => {
          el.clear();
        });
        field.after(b);
      }
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'select()';
        b.addEventListener('click', () => {
          el.focus();
          el.select();
        });
        field.after(b);
      }
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'focus()';
        b.addEventListener('click', () => {
          el.focus();
        });
        field.after(b);
      }
    },
  },
);
