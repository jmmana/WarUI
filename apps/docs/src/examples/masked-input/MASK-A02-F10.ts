import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F10',
  'Keyboard shortcuts and special keys',
  'Arrow up and down step the hour or minute under the caret, Enter commits and browser shortcuts are left alone.',
  {
    fields: [
      [
        ['preset', 'time'],
        ['step-keys', true],
        ['default-value', '09:59'],
      ],
    ],
    readout: state,
    check: {
      run: ([f], lib) => {
        f!.setSelectionRange(3, 3);
        lib.warMaskedInputTestUtils.press(f!, 'ArrowUp');
      },
      expect: 'value=09:00',
    },
  },
);
