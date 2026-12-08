import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F11',
  'Indent style and block indent',
  'Select several lines and press Tab or Shift+Tab; tabs are four wide.',
  {
    attributes: [
      ['multiline', true],
      ['tab-behavior', 'insert'],
      ['tab-size', 4],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.setValue('first\nsecond');
      demo.button('Select all', () => demo.field.select());
      demo.button('Use tab characters', () => {
        demo.field.insertSpaces = false;
        return 'tabs';
      });
    },
  },
);
