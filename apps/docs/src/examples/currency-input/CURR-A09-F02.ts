import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F02',
  'Locale-aware formatting',
  'The same amount is written the way each locale writes it.',
  {
    fields: [
      [
        ['currency', 'EUR'],
        ['value', '1234.5'],
      ],
    ],
    controls: [
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'de-DE',
        options: ['de-DE', 'en-US', 'fr-FR'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ locale: String(v['locale']) as never }),
    readout: state,
    check: { expect: '1.234,50' },
  },
);
