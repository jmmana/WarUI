import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F14',
  'IME-safe key handling',
  'Enter that confirms an IME candidate never sends.',
  {
    attributes: [
      ['multiline', true],
      ['enter-behavior', 'send'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-submit');
      demo.button('Enter while composing', () => {
        demo.field.inputElement?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }),
        );
        return 'composing Enter ignored';
      });
    },
  },
);
