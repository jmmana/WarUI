import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F12',
  'Fast mask',
  'The button applies 1,000 masked edits and shows the time on this device.',
  {
    attributes: [['mask', '9999 9999 9999 9999']],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'Run 1,000 edits';
        b.addEventListener('click', () => {
          const start = performance.now();
          for (let i = 0; i < 1000; i++) {
            (field as HTMLElement & { value: string }).value = String(i);
            void (field as HTMLElement & { rawValue: string }).rawValue;
          }
          note.textContent = Math.round(performance.now() - start) + ' ms';
        });
        field.after(b);
      }
    },
  },
);
