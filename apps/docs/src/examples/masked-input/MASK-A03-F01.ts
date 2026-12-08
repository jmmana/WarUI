import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F01',
  'Phone numbers by country',
  'The pattern follows the chosen country, or the +code typed at the start.',
  {
    fields: [[['preset', 'phone']]],
    controls: [
      {
        name: 'country',
        label: 'Country',
        type: 'select',
        default: 'ES',
        options: ['US', 'CO', 'MX', 'ES', 'GB', 'FR', 'DE', 'BR'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ country: String(v['country']) }),
    readout: ([f]) => `value=${f!.value} typed=${f!.typedValue}`,
    check: {
      type: '600000000',
      expect: 'value=600 00 00 00 typed=+34600000000',
    },
  },
);
