import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F12',
  'Undo and redo',
  'Undo and redo restore earlier amounts, including presets.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['amount-presets', '10 20'],
      ],
    ],
    buttons: [
      ['Undo', ([f]) => f!.undo()],
      ['Redo', ([f]) => f!.redo()],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!.setValue(10);
        f!.setValue(20);
        f!.undo();
      },
      expect: 'value=10',
    },
  },
);
