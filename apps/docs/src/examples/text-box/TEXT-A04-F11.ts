import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F11',
  'Async Validators with Debounce',
  'Type admin and pause: one request, then the message.',
  {
    attributes: [
      ['validation-trigger', 'input'],
      ['async-debounce', 500],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      let calls = 0;
      let aborted = 0;
      demo.field.asyncValidator = (value, signal) =>
        new Promise((resolve) => {
          calls++;
          signal.addEventListener('abort', () => aborted++);
          setTimeout(
            () => resolve(value === 'admin' ? 'That name is taken' : ''),
            600,
          );
        });
      demo.button('Requests', () => ({ calls, aborted }));
    },
  },
);
