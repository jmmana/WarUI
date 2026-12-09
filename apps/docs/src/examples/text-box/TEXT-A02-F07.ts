import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F07',
  'Inline Label',
  'The label shares the row with the field.',
  {
    attributes: [['label-placement', 'inline']],
    setup: (element) => {
      const demo = demoTools(element);
      for (const v of ['inline', 'top'] as const)
        demo.button(v, () => {
          demo.field.labelPlacement = v;
          return 'labelPlacement=' + v;
        });
    },
  },
);
