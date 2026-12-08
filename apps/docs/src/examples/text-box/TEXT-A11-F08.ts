import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F08',
  'High Contrast and Forced Colors',
  'The high-contrast theme uses system colours and a 2px border.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      for (const v of ['high-contrast', 'auto'] as const)
        demo.button(v, () => {
          demo.field.theme = v;
          return 'theme=' + v;
        });
    },
  },
);
