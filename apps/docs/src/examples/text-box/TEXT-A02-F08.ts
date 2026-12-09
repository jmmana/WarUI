import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F08',
  'Left-Aligned Label with Width',
  'The label column has the width you choose.',
  {
    attributes: [
      ['label-placement', 'left'],
      ['label-width', '8rem'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      for (const v of ['8rem', '14rem'] as const)
        demo.button(v, () => {
          demo.field.labelWidth = v;
          return 'labelWidth=' + v;
        });
    },
  },
);
