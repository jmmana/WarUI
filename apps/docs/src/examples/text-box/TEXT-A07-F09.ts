import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F09',
  'Hard wrap on submit',
  'The submitted value is wrapped at column 20.',
  {
    attributes: [
      ['multiline', true],
      ['wrap-column', 20],
      ['name', 'body'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.setValue(
        'the quick brown fox jumps over the lazy dog and keeps running',
      );
      demo.button('Wrapped value', () => demo.field.getWrappedValue());
    },
  },
);
