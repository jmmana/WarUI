import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A09-F08',
  'Locale switching at run time',
  'Changing locale re-renders the number.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['locale', 'es-ES'],
        ['value', '1234.5'],
      ],
    ],
    actions: [
      [
        'es-ES',
        (f) => {
          f[0]!.locale = 'es-ES';
        },
      ],
      [
        'en-US',
        (f) => {
          f[0]!.locale = 'en-US';
        },
      ],
      [
        'de-CH',
        (f) => {
          f[0]!.locale = 'de-CH';
        },
      ],
    ],
    readout: (f) => `locale: ${f[0]!.locale}`,
  },
);
