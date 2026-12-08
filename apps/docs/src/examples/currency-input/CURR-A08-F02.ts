import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F02',
  'Light and dark themes',
  'Light and dark themes.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '5'],
      ],
    ],
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'dark',
        options: ['dark', 'light', 'auto'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ theme: String(v['theme']) as never }),
    readout: ([f]) => f!.effectiveTheme,
    check: { expect: 'dark' },
  },
);
