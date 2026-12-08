import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F07',
  'Dynamic and alternative masks',
  'The longer pattern takes over when the digits stop fitting the short one, without losing characters.',
  {
    props: () => ({ masks: ['999-9999', '(999) 999-9999'] }),
    readout: ([f]) => `value=${f!.value} mask=${f!.maskFor()}`,
    check: {
      type: '5550101234',
      expect: 'value=(555) 010-1234 mask=(999) 999-9999',
    },
  },
);
