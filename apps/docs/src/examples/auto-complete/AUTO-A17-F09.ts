import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F09',
  'Per-Part Class Hooks',
  'classNames adds your classes to the root, input, listbox and options.',
  [],
  {
    actions: [
      [
        'Input classes',
        (f) => ({
          classes: f.shadowRoot?.querySelector('[part=input]')?.className,
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.classNames = { input: 'demo-input', option: 'demo-option' };
    },
  },
);
