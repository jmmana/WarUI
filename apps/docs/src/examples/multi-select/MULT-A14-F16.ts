import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F16',
  'Accessible overflow summary (+N more)',
  'The +N more button names the hidden count and reveals every tag when activated.',
  [['max-tag-count', '1']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry'];
      f.value = ['Apple', 'Banana', 'Cherry'];
    },
    actions: [
      [
        'Read label',
        (f) => ({
          label: f.shadowRoot
            ?.querySelector('[part=overflow]')
            ?.getAttribute('aria-label'),
        }),
      ],
    ],
  },
);
