import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F01',
  'Fast typing under load',
  'Typing a long number runs without delay; the time of two hundred keystrokes is shown.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['live-format', true],
      ],
    ],
    buttons: [
      [
        'Type 200 keystrokes',
        ([f]) => {
          const i = f!.shadowRoot!.querySelector('input')!;
          i.focus();
          const start = performance.now();
          for (let n = 0; n < 200; n++) {
            i.value = String(1000000 + n);
            i.dispatchEvent(new Event('input', { bubbles: true }));
          }
          return `200 keystrokes in ${Math.round(performance.now() - start)} ms`;
        },
      ],
    ],
    check: {
      run: ([f]) => {
        const i = f!.shadowRoot!.querySelector('input')!;
        i.value = '1000001';
        i.dispatchEvent(new Event('input', { bubbles: true }));
        return i.value;
      },
      expect: '1,000,001',
    },
  },
);
