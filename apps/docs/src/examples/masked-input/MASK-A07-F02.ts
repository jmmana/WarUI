import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F02',
  'Keyboard map',
  'Every action has a key: type, arrows to step, Insert for overwrite, Ctrl+Z and Ctrl+Y, Escape to revert, Enter to commit.',
  {
    fields: [
      [
        ['preset', 'time'],
        ['step-keys', true],
        ['escape-reverts', true],
        [
          'helper-text',
          'Up/Down step, Insert overwrite, Ctrl+Z undo, Escape revert',
        ],
      ],
    ],
    readout: ([f]) => `value=${f!.value} mode=${f!.editMode}`,
    check: {
      type: '0100',
      run: ([f], lib) => {
        f!.setSelectionRange(0, 0);
        lib.warMaskedInputTestUtils.press(f!, 'ArrowDown');
        lib.warMaskedInputTestUtils.press(f!, 'Insert');
      },
      expect: 'value=00:00 mode=overwrite',
    },
  },
);
