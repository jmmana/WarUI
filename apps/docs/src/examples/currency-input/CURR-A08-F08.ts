import { currencyDemo, part } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F08',
  'Symbol and sign styling',
  'Parts style the currency selector and the sign button.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['sign-toggle', true],
        ['allow-negative', true],
        ['value', '1234.5'],
      ],
    ],
    setup: (_, target) => {
      const style = target.ownerDocument.createElement('style');
      style.textContent =
        'war-currency-input::part(sign) { font-weight: 800; font-size: 1.3em } war-currency-input::part(currency) { font-family: monospace }';
      target.append(style);
    },
    check: {
      run: ([f]) =>
        `${Boolean(f!.shadowRoot!.querySelector('[part=sign]'))} ${Boolean(f!.shadowRoot!.querySelector('[part=currency]'))}`,
      expect: 'true true',
    },
  },
);
