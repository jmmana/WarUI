import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F18',
  'High-Frequency External Updates',
  'With coalesce, 1000 value writes reach the DOM once per frame.',
  {
    attributes: [['coalesce', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Assign 1000 values', () => {
        for (let i = 1; i <= 1000; i++) demo.field.value = 'tick ' + i;
        const before = demo.field.inputElement!.value;
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            demo.show({ before, after: demo.field.inputElement!.value }),
          ),
        );
      });
    },
  },
);
