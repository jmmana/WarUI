import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F06',
  'Undo and redo',
  'Ctrl+Z and Ctrl+Y undo and redo; fast typing counts as one step.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['undo-group-ms', '0'],
      ],
    ],
    buttons: [
      ['Undo', ([f]) => f!.undo()],
      ['Redo', ([f]) => f!.redo()],
    ],
    readout: state,
    check: {
      type: '1234',
      run: ([f]) => {
        f!.undo();
      },
      expect: 'value=123 ',
    },
  },
);
