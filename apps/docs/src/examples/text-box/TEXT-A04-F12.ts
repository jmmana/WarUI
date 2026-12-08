import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F12',
  'Async Cancellation',
  'A newer value aborts the older request.',
  {
    attributes: [
      ['validation-trigger', 'input'],
      ['async-debounce', 50],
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
      const type = (text: string) => {
        const input = demo.field.inputElement!;
        input.value = text;
        input.dispatchEvent(new Event('input'));
      };
      demo.button('Race admin vs guest', () => {
        type('admin');
        setTimeout(() => type('guest'), 200);
      });
    },
  },
);
