import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F10',
  'Tab inserts or moves focus',
  'Tab inserts spaces; press Escape then Tab to leave.',
  {
    attributes: [
      ['multiline', true],
      ['tab-behavior', 'insert'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-input');
    },
  },
);
