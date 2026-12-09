import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F11',
  'Calculator popup',
  'A button opens an exact calculator; its result fills the field when you confirm.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['calculator', true],
        ['calculator-history', true],
        ['value', '19.99'],
      ],
    ],
    controls: [
      {
        type: 'toggle',
        name: 'calculator',
        label: 'Calculator',
        default: true,
      },
    ] as never,
    props: (values) => ({ calculator: values.calculator !== false }),
    readout: state,
    check: {
      run: async ([f]) => {
        f!.openCalculator();
        await f!.updateComplete;
        const input = f!.shadowRoot!.querySelector<HTMLInputElement>(
          '[part~="calculator-input"]',
        )!;
        input.value = '19.99 + 0.01 + 5.5 × 2';
        input.dispatchEvent(new Event('input'));
        f!.applyCalculator();
      },
      expect: 'value=31',
    },
  },
);
