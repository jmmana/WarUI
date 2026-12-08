import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F19',
  'Native vs Custom Suggestions',
  'As a combobox the browser autofill popup is turned off.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Act as combobox', () => {
        demo.field.ariaDelegate = { role: 'combobox' };
        requestAnimationFrame(() =>
          demo.show({
            autocomplete: demo.field.inputElement!.getAttribute('autocomplete'),
          }),
        );
      });
    },
  },
);
