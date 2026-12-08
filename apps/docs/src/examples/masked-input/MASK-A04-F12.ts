import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F12',
  'Test values and sample data',
  'Invented sample values fill any preset for demos and tests.',
  {
    fields: [[['preset', 'card']]],
    buttons: [
      [
        'Fill test value',
        ([f], lib) => f!.setValue(lib.sampleValue(f!.preset)),
      ],
    ],
    readout: ([f]) => `value=${f!.value} valid=${f!.errors.length === 0}`,
    check: {
      run: ([f], lib) => {
        f!.setValue(lib.sampleValue('card'));
        return `${f!.value} ${f!.errors.length}`;
      },
      expect: '4111 1111 1111 1111 0',
    },
  },
);
