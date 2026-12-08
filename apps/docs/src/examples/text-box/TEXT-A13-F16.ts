import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F16',
  'Touched, Dirty and Pristine',
  'The same flags every adapter reads.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Read flags', () => ({
        touched: demo.field.touched,
        dirty: demo.field.dirty,
      }));
      demo.button('Reset', () => {
        demo.field.formResetCallback();
        return 'reset';
      });
    },
  },
);
