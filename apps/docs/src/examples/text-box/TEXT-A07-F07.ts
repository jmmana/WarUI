import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F07',
  'Keyboard resizing',
  'Focus the handle: arrows resize in steps of 24px and Home resets.',
  {
    attributes: [
      ['multiline', true],
      ['resize', 'both'],
      ['resize-step', 24],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-size-change');
    },
  },
);
