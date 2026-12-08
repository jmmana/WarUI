import { autocompleteToken } from '@warlockcode/warui';
import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F02',
  'Autocomplete Token Builder',
  'Builds a standards-ordered token and applies it.',
  {
    attributes: [['name', 'street']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Shipping street', () => {
        demo.field.autocomplete = autocompleteToken({
          field: 'street-address',
          address: 'shipping',
          section: 'gift',
        });
        return demo.field.autocomplete;
      });
    },
  },
);
