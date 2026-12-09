import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F03',
  'Mouse wheel',
  'While the field has focus the wheel steps the amount; otherwise the page scrolls.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['wheel', true],
        ['value', '10'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        const i = f!.shadowRoot!.querySelector('input')!;
        i.focus();
        i.dispatchEvent(
          new WheelEvent('wheel', { deltaY: -1, cancelable: true }),
        );
        i.blur();
      },
      expect: 'value=11',
    },
  },
);
