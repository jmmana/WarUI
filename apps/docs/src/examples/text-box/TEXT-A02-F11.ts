import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F11',
  'Density Modes',
  'Compact, standard and comfortable change the control height.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      for (const v of ['compact', 'standard', 'comfortable'] as const)
        demo.button(v, () => {
          demo.field.density = v;
          return 'density=' + v;
        });
    },
  },
);
