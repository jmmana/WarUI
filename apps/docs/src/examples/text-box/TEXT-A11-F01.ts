import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F01',
  'Design Token Inventory',
  'Reads the tokens the field resolves right now.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Read computed field styles', () => {
        const s = getComputedStyle(
          demo.field.shadowRoot!.querySelector('.field')!,
        );
        return {
          height: s.minHeight,
          radius: s.borderRadius,
          background: s.backgroundColor,
        };
      });
    },
  },
);
