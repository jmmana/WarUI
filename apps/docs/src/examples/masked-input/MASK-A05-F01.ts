import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F01',
  'Sizes, variants and states',
  'Sizes, variants, disabled and read-only states follow the theme tokens.',
  {
    fields: [
      [
        ['label', 'Small filled'],
        ['mask', '999'],
        ['size', 'sm'],
        ['variant', 'filled'],
      ],
      [
        ['label', 'Large underlined'],
        ['mask', '999'],
        ['size', 'lg'],
        ['variant', 'underlined'],
      ],
      [
        ['label', 'Disabled'],
        ['mask', '999'],
        ['disabled', true],
      ],
      [
        ['label', 'Read only'],
        ['mask', '999'],
        ['readonly', true],
      ],
    ],
    readout: (f) =>
      `${f[0]!.variant} ${f[1]!.variant} ${f[2]!.disabled} ${f[3]!.readonly}`,
    check: { expect: 'filled underlined true true' },
  },
);
