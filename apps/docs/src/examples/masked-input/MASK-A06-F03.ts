import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F03',
  'Programmatic API',
  'Methods change the mask, set, select, clear and check the value.',
  {
    fields: [[['mask', '999999']]],
    buttons: [
      ['setValue', ([f]) => f!.setValue('123456')],
      ['setMask', ([f]) => f!.setMask('99-99-99')],
      ['select', ([f]) => f!.select()],
      ['clear', ([f]) => f!.clear()],
      ['checkValidity', ([f]) => `valid=${f!.checkValidity()}`],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!.setValue('123456');
        f!.setMask('99-99-99');
        return f!.value;
      },
      expect: '12-34-56',
    },
  },
);
