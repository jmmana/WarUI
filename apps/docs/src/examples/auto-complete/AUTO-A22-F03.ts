import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F03',
  'Attribute/property reflection and CustomEvent contract',
  'Reads which attributes reflect and the flags of the war-change event (bubbles, composed).',
  [['value', 'Germany']],
  {
    actions: [
      [
        'Reflection',
        (f) => ({
          value: f.getAttribute('value'),
          multiple: f.hasAttribute('multiple'),
          disabled: f.hasAttribute('disabled'),
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.addEventListener('war-change', (e) =>
        console.info('bubbles', e.bubbles, 'composed', e.composed),
      );
    },
  },
);
