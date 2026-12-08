import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F05',
  'Resize handle with axis lock',
  'Only the vertical axis can be dragged.',
  {
    attributes: [
      ['multiline', true],
      ['resize', 'vertical'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Read size', () => demo.field.getSize());
    },
  },
);
