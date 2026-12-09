import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F06',
  'National identifiers and tax numbers',
  'Identifiers are formatted and their check digits verified in the browser.',
  {
    fields: [[['preset', 'id']]],
    controls: [
      {
        name: 'type',
        label: 'Identifier',
        type: 'select',
        default: 'es-nif',
        options: ['es-nif', 'br-cpf', 'co-nit', 'us-ssn'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ idType: String(v['type']) }),
    readout: ([f]) => `value=${f!.value} ${f!.errors.join() || f!.completion}`,
    check: { type: '12345678a', expect: 'The check digit does not match' },
  },
);
