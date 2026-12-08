import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F05',
  'Exposed parts',
  'Label, input, selector, presets and sign button are parts a page can style.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['sign-toggle', true],
        ['amount-presets', '5'],
      ],
    ],
    readout: ([f]) =>
      ['label', 'input', 'currency', 'sign', 'presets']
        .filter((n) => f!.shadowRoot!.querySelector(`[part~="${n}"]`))
        .join(' '),
    check: { expect: 'label input currency sign presets' },
  },
);
