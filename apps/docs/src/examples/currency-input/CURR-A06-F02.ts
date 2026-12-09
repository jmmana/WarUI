import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F02',
  'Linked dual-currency inputs',
  'Two fields stay linked through a rate: change either one.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['label', 'Dollars'],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Euros'],
        ['currency', 'EUR'],
      ],
    ],
    setup: ([a, b]) => {
      const rate = 0.9;
      a!.addEventListener('war-change', () =>
        b!.setValue(
          a!.value === null ? null : Number((a!.value * rate).toFixed(2)),
        ),
      );
      b!.addEventListener('war-change', () =>
        a!.setValue(
          b!.value === null ? null : Number((b!.value / rate).toFixed(2)),
        ),
      );
    },
    readout: ([a, b]) => `usd=${a!.value} eur=${b!.value}`,
    check: { type: '100', expect: 'usd=100 eur=90' },
  },
);
