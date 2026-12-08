import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F18',
  'Placeholder-aware sizing',
  'An empty field is as tall as its long placeholder.',
  {
    attributes: [
      ['multiline', true],
      ['auto-grow', true],
      ['rows', 1],
      ['size-to-placeholder', true],
      [
        'placeholder',
        'Describe the problem. Include what you expected, what happened instead, and the steps that reproduce it, one per line if you can.',
      ],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Measure', () => {
        demo.field.measure();
        return demo.field.getSize();
      });
    },
  },
);
