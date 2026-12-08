import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A05-F04',
  'Programmatic API',
  'setValue(), stepBy(), clear(), validate() and reset() drive the field.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['min', '0'],
        ['max', '10'],
      ],
    ],
    actions: [
      ['setValue(4)', (f) => f[0]!.setValue(4)],
      ['stepBy(2)', (f) => f[0]!.stepBy(2)],
      ['clear()', (f) => f[0]!.clear()],
      [
        'validate()',
        (f) => {
          f[0]!.dataset.valid = String(f[0]!.validate());
        },
      ],
      ['reset()', (f) => f[0]!.reset()],
    ],
    readout: (f) =>
      `value: ${f[0]!.value}, validate(): ${f[0]!.dataset.valid ?? 'not run'}`,
  },
);
