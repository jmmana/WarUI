import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F06',
  'Resize constraints and auto-grow',
  'With no-shrink a grown height is kept while auto-grow still respects maxRows.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
      ['max-rows', 5],
      ['no-shrink', true],
      ['resize', 'vertical'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Insert 9 lines', () => {
        demo.field.setValue(
          Array.from({ length: 9 }, (_, i) => 'line ' + (i + 1)).join('\n'),
        );
      });
      demo.button('Clear', () => demo.field.setValue(''));
      demo.button('Reset size', () => demo.field.resetSize());
    },
  },
);
