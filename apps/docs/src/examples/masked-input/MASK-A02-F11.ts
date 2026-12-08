import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F11',
  'Autofill and password managers',
  'Autofilled text is formatted by the mask using the right autocomplete name.',
  {
    fields: [
      [
        ['preset', 'card'],
        ['detect-autofill', true],
        ['name', 'cc'],
      ],
    ],
    buttons: [
      [
        'Simulate autofill',
        ([f]) => {
          f!.inputElement!.value = '4111111111111111';
          f!.inputElement!.dispatchEvent(new Event('input'));
        },
      ],
    ],
    readout: ([f]) =>
      `value=${f!.value} autocomplete=${f!.inputElement?.getAttribute('autocomplete')}`,
    check: {
      run: ([f]) => {
        f!.inputElement!.value = '4111111111111111';
        f!.inputElement!.dispatchEvent(new Event('input'));
      },
      expect: 'value=4111 1111 1111 1111 autocomplete=cc-number',
    },
  },
);
