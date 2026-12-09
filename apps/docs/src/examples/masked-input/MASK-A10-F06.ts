import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F06',
  'Forms and state integration',
  'The field works with FormData, reset and an external state store without fighting the user.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
        ['default-value', '111-111'],
      ],
    ],
    form: true,
    readout: ([f]) => `value=${f!.value} dirty=${f!.dirty}`,
    check: {
      run: ([f]) => {
        f!.setValue('222222');
        f!.formResetCallback();
        return f!.value;
      },
      expect: '111-111',
    },
  },
);
