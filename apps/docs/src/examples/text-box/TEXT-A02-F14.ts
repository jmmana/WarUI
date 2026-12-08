import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F14',
  'Responsive Label Placement',
  'Below 400px the side label moves to the top.',
  {
    attributes: [
      ['label-placement', 'left'],
      ['placement-breakpoint', 400],
      ['full-width', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      for (const w of ['600px', '300px'])
        demo.button('Width ' + w, () => {
          demo.field.style.width = w;
          return w;
        });
    },
  },
);
