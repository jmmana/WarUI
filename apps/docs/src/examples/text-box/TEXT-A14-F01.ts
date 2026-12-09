import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F01',
  'Stable Root Test ID',
  'data-testid stays on the host through re-renders.',
  {
    attributes: [['data-testid', 'customer']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Query by test id', () => {
        demo.field.helperText = 'Re-rendered';
        return { found: demo.field.matches('[data-testid="customer"]') };
      });
    },
  },
);
