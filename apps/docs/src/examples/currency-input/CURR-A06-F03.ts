import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F03',
  'Net, tax and gross',
  'Type the net amount; tax and gross follow, added in exact cents.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['label', 'Net'],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Tax 19%'],
        ['plaintext', true],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Gross'],
        ['plaintext', true],
      ],
    ],
    setup: ([net, tax, gross]) => {
      net!.addEventListener('war-change', () => {
        tax!.setValue(Number(((net!.value ?? 0) * 0.19).toFixed(2)));
        gross!.money = net!.money;
        gross!.addAmount(tax!.value ?? 0);
      });
    },
    readout: ([, tax, gross]) => `tax=${tax!.value} gross=${gross!.value}`,
    check: { type: '100', expect: 'tax=19 gross=119' },
  },
);
