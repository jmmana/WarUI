import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F01',
  'Rendering cost and frame budget',
  'Applying the mask is timed live on this machine; no stored benchmark numbers.',
  {
    fields: [
      [
        ['mask', '9999 9999 9999 9999'],
        ['perf-marks', true],
      ],
    ],
    buttons: [
      [
        'Format 500 values',
        ([f]) => {
          const start = performance.now();
          for (let i = 0; i < 500; i++)
            f!.setValue(String(4111111111110000 + i));
          return `500 values in ${(performance.now() - start).toFixed(1)} ms`;
        },
      ],
    ],
    check: {
      run: ([f]) => {
        for (let i = 0; i < 500; i++) f!.setValue(String(4111111111110000 + i));
        return f!.value;
      },
      expect: '4111 1111 1111 0499',
    },
  },
);
