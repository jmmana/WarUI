import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F08',
  'Currency selector semantics',
  'The currency selector is a native select with its own name.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
      ],
    ],
    readout: ([f]) =>
      f!.shadowRoot!.querySelector('select')!.getAttribute('aria-label')!,
    check: { expect: 'Currency selector semantics: currency' },
  },
);
