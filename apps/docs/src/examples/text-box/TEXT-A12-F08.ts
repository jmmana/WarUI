import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F08',
  'Large Textarea Content',
  'Loads 200,000 characters and times it.',
  {
    attributes: [
      ['multiline', true],
      ['rows', 6],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Load 200k characters', () => {
        const start = performance.now();
        demo.field.setValue('lorem ipsum dolor sit amet\n'.repeat(7500));
        return {
          length: demo.field.value.length,
          ms: Math.round(performance.now() - start),
        };
      });
    },
  },
);
