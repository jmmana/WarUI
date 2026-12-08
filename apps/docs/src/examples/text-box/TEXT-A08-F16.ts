import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F16',
  'Input Adapter for Suggestion Components',
  'An external list drives the field through its adapter.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const adapter = demo.field.getInputAdapter();
      for (const city of ['Bogota', 'Lima'])
        demo.button(city, () => {
          adapter.setValue(city);
          adapter.focus();
          return { value: adapter.getValue() };
        });
    },
  },
);
