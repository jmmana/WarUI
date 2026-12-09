import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F02',
  'Keyboard stepping with modifiers',
  'Arrows step by one, Page keys by ten, Shift by ten and Alt by a tenth.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['keyboard-alternatives', true],
        ['value', '100'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!
          .shadowRoot!.querySelector('input')!
          .dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true }),
          );
      },
      expect: 'value=110',
    },
  },
);
