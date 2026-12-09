import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F12',
  'Visual Variants: Outlined, Filled, Underlined, Borderless',
  'Each variant changes only the visual treatment of the same field.',
  {
    controls: [
      choice('variant', 'Variant', 'outlined', [
        'outlined',
        'filled',
        'underlined',
        'borderless',
      ]),
    ],
    properties: (values) => ({ variant: values.variant }),
  },
);
