import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F03',
  'Locale number formatting',
  'Grouping and decimal marks follow the locale.',
  {
    fields: [[['preset', 'number']]],
    controls: [
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'de-DE',
        options: ['de-DE', 'en-US', 'fr-FR', 'es-ES'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ lang: String(v['locale']) }),
    readout: ([f]) => f!.value,
    check: { type: '1234,5', expect: '1.234,5' },
  },
);
