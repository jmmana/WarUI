import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F02',
  'Backspace and delete handling',
  'Backspace right after a literal removes the digit before it; Ctrl+Backspace removes the group; the checkbox keeps the slots empty instead.',
  {
    fields: [[['mask', '999-999']]],
    controls: [
      {
        name: 'keep',
        label: 'Leave slots empty',
        type: 'checkbox',
        default: false,
      },
    ],
    props: (v) => ({ keepSlots: Boolean(v['keep']) }),
    readout: state,
    check: {
      type: '12345',
      run: ([f], lib) => {
        f!.setSelectionRange(4, 4);
        lib.warMaskedInputTestUtils.backspace(f!);
        return f!.value;
      },
      expect: '124-5',
    },
  },
);
