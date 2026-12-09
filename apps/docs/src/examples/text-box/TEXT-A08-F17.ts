import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F17',
  'ARIA Delegation for Comboboxes',
  'The consumer sets combobox ARIA on the native input.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      let open = false;
      demo.button('Toggle popup state', () => {
        open = !open;
        demo.field.ariaDelegate = {
          role: 'combobox',
          'aria-expanded': String(open),
          'aria-autocomplete': 'list',
        };
        requestAnimationFrame(() => {
          const input = demo.field.inputElement!;
          demo.show({
            role: input.getAttribute('role'),
            expanded: input.getAttribute('aria-expanded'),
          });
        });
      });
    },
  },
);
