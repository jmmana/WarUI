import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F12',
  'Part Class Hooks',
  'partClasses adds your utility classes to internal parts.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.partClasses = { field: 'rounded shadow', input: 'font-mono' };
      demo.button(
        'Read classes',
        () => demo.field.shadowRoot!.querySelector('[part="field"]')!.className,
      );
    },
  },
);
