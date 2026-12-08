import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F13',
  'Enter to send',
  'Enter sends and clears; Shift+Enter adds a line.',
  {
    attributes: [
      ['multiline', true],
      ['enter-behavior', 'send'],
      ['auto-grow', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.addEventListener('war-submit', () => {
        demo.show('sent: ' + demo.field.value);
        demo.field.setValue('');
      });
    },
  },
);
