import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F05',
  'Bidirectional text',
  'Mixed-direction text is isolated so signs do not jump.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['bidi', 'ltr'],
        ['label', 'المبلغ (USD)'],
        ['value', '5'],
      ],
    ],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return ['dir'].map((n) => `${n}=${i.getAttribute(n)}`).join(' ');
    },
    check: { expect: 'dir=ltr' },
  },
);
