import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F15',
  'Long Label and Helper Wrapping',
  'Long unbroken text wraps without overflowing.',
  {
    attributes: [
      [
        'label',
        'A very long label that explains exactly which of the several billing reference numbers you should type here',
      ],
      [
        'helper-text',
        'ReferenceNumbersWithoutAnySpacesStillWrapInsteadOfOverflowingTheFieldBoundaries0123456789',
      ],
      ['label-placement', 'left'],
      ['label-width', '10rem'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      for (const w of ['100%', '20rem'])
        demo.button('Width ' + w, () => {
          demo.field.style.width = w;
          return w;
        });
    },
  },
);
