import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F13',
  'Scheduled Async Validators',
  'Superseded runs are aborted and never applied.',
  {
    attributes: [['validation-trigger', 'input']],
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
      demo.button('Type admin then admins quickly', () => {
        type('admin');
        setTimeout(() => type('admins'), 450);
      });
    },
  },
);
