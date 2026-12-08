import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F20',
  'RTL resize',
  'In right-to-left the left arrow widens the field.',
  {
    attributes: [
      ['multiline', true],
      ['resize', 'both'],
      ['dir', 'rtl'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-size-change');
    },
  },
);
