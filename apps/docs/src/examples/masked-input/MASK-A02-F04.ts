import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F04',
  'Overwrite and insert modes',
  'Press Insert to switch between inserting and replacing; the mode is shown and announced.',
  {
    fields: [
      [
        ['mask', '99-99'],
        ['default-value', '12-34'],
      ],
    ],
    buttons: [
      [
        'Toggle mode',
        ([f]) => {
          f!.editMode = f!.editMode === 'insert' ? 'overwrite' : 'insert';
        },
      ],
    ],
    readout: ([f]) => `mode=${f!.editMode} value=${f!.value}`,
    check: {
      run: ([f], lib) => {
        lib.warMaskedInputTestUtils.press(f!, 'Insert');
        f!.setSelectionRange(0, 0);
        lib.warMaskedInputTestUtils.type(f!, '9');
      },
      expect: 'mode=overwrite value=92-34',
    },
  },
);
