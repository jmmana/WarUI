import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F09',
  'Currency and unit localisation',
  'The currency code and the unit are shown beside the value, with conversion between units.',
  {
    fields: [
      [
        ['label', 'Price'],
        ['preset', 'currency'],
        ['currency', 'JPY'],
        ['decimals', '0'],
      ],
      [
        ['label', 'Height'],
        ['preset', 'unit'],
        ['unit', 'cm'],
      ],
    ],
    readout: (f, lib) =>
      `${f[0]!.prefixText} ${f[0]!.value} / ${f[1]!.suffixText} in=${lib.convertUnit(Number(f[1]!.typedValue ?? 0), 'cm', 'in').toFixed(1)}`,
    check: {
      type: '1500',
      run: (f, lib) => {
        lib.warMaskedInputTestUtils.type(f[1]!, '254');
      },
      expect: 'JPY 1,500 / cm in=100.0',
    },
  },
);
