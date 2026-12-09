import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F10',
  'Size Scale',
  'Five sizes from xs to xl.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      for (const v of ['xs', 'sm', 'md', 'lg', 'xl'] as const)
        demo.button(v, () => {
          demo.field.size = v;
          return 'size=' + v;
        });
    },
  },
);
