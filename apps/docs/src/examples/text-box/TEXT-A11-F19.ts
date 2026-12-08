import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F19',
  'Unstyled Headless Mode',
  'Removes every built-in style, keeping behaviour and parts.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Toggle unstyled', () => {
        demo.field.unstyled = !demo.field.unstyled;
        return 'unstyled=' + demo.field.unstyled;
      });
    },
  },
);
