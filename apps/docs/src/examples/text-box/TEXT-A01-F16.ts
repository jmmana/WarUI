import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F16',
  'Programmatic focus and blur',
  'Use the buttons to move focus into and out of the field.',
  {
    setup: (field) => {
      for (const action of ['focus', 'blur'] as const) {
        const button = field.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = action;
        button.addEventListener('mousedown', (event) => event.preventDefault());
        button.addEventListener('click', () => field[action]());
        field.after(button);
      }
    },
  },
);
