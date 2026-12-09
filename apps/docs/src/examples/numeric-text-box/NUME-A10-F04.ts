import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F04',
  'Vue integration',
  'Use the Vue wrapper with v-model.',
  {
    fields: [
      [
        ['label', 'vue binding'],
        ['value', '1'],
        ['show-spinners', true],
      ],
    ],
    readout: (f) => `bound value: ${f[0]!.value}`,
    sources: { vue: `<WarNumericTextBox v-model="qty" />` },
  },
);
