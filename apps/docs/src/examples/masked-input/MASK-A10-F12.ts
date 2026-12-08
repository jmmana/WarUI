import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F12',
  'Testing utilities per framework',
  'Tests drive the field through helpers and read a state snapshot instead of internal markup.',
  {
    fields: [[['preset', 'card']]],
    buttons: [
      [
        'Interact',
        ([f], lib) => {
          lib.warMaskedInputTestUtils.type(f!, '4111111111111111');
          return JSON.stringify(f!.getState());
        },
      ],
    ],
    check: {
      run: ([f], lib) => {
        lib.warMaskedInputTestUtils.type(f!, '4111111111111111');
        return JSON.stringify(f!.getState());
      },
      expect: '"state":"complete"',
    },
  },
);
