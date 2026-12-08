import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F12',
  'Testing and mocking helpers',
  'Exported helpers type, paste and delete as a person would, in any test runner.',
  {
    fields: [[['mask', '999-999']]],
    buttons: [
      [
        'Run helper script',
        ([f], lib) => {
          const user = lib.warMaskedInputTestUtils;
          f!.setValue('');
          user.type(f!, '1234');
          user.backspace(f!);
          user.paste(f!, '999');
        },
      ],
    ],
    readout: state,
    check: {
      run: ([f], lib) => {
        const user = lib.warMaskedInputTestUtils;
        user.type(f!, '1234');
        user.backspace(f!);
        user.paste(f!, '999');
        return f!.value;
      },
      expect: '123-999',
    },
  },
);
