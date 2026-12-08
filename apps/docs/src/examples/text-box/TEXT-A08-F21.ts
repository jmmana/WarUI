import { diagnoseAutocomplete } from '@warlockcode/warui';
import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F21',
  'Autocomplete Diagnostics',
  'Reports configurations that break autofill.',
  {
    attributes: [['type', 'password']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Diagnose', () =>
        diagnoseAutocomplete({
          type: demo.field.type,
          autocomplete: demo.field.autocomplete,
          name: demo.field.name,
          suggestions: Boolean(demo.field.suggestions),
        }),
      );
      demo.button('Fix', () => {
        demo.field.name = 'password';
        demo.field.autocomplete = 'current-password';
        return 'fixed';
      });
    },
  },
);
