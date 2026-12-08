import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F07',
  'Postal codes and addresses',
  'The postal pattern follows the country, mixing letters and digits.',
  {
    fields: [[['preset', 'postal']]],
    controls: [
      {
        name: 'country',
        label: 'Country',
        type: 'select',
        default: 'CA',
        options: ['US', 'CA', 'GB', 'ES', 'CO', 'MX', 'BR', 'NL'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ country: String(v['country']) }),
    readout: state,
    check: { type: 'k1a0b1', expect: 'value=K1A 0B1' },
  },
);
