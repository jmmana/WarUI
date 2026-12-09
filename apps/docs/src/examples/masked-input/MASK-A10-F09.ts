import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F09',
  'Data adapters',
  'An adapter maps an API record to the field and back.',
  {
    fields: [[['mask', '(999) 999-9999']]],
    buttons: [
      [
        'Load record',
        ([f]) => f!.setValue({ area: '555', line: '0101234' }.area + '0101234'),
      ],
      [
        'To record',
        ([f]) =>
          JSON.stringify({
            area: f!.rawValue.slice(0, 3),
            line: f!.rawValue.slice(3),
          }),
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        const toModel = (r: { area: string; line: string }) => r.area + r.line;
        f!.setValue(toModel({ area: '555', line: '0101234' }));
        return JSON.stringify({
          area: f!.rawValue.slice(0, 3),
          line: f!.rawValue.slice(3),
        });
      },
      expect: '{"area":"555","line":"0101234"}',
    },
  },
);
