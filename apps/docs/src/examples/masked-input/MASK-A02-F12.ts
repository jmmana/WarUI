import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F12',
  'Undoable programmatic changes',
  'Code decides whether its change joins the undo history and fires events.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['default-value', '111-111'],
      ],
    ],
    buttons: [
      ['Set (undoable)', ([f]) => f!.setValue('222222', { history: true })],
      ['Set (silent, clears history)', ([f]) => f!.setValue('333333')],
      ['Undo', ([f]) => f!.undo()],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!.setValue('222222', { history: true });
        const set = f!.value;
        f!.undo();
        return `${set} then ${f!.value}`;
      },
      expect: '222-222 then 111-111',
    },
  },
);
