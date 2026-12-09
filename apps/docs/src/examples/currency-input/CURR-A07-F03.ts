import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F03',
  'Keyboard map',
  'Arrows step, Enter commits and typing edits; no pointer is needed.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['step', '5'],
        ['value', '10'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!
          .shadowRoot!.querySelector('input')!
          .dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
          );
      },
      expect: 'value=15',
    },
  },
);
