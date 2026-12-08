import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F08',
  'Empty, loading and invalid data states',
  'Empty, loading, invalid and bad input states never throw.',
  {
    fields: [
      [
        ['label', 'Empty'],
        ['mask', '999'],
        ['placeholder', 'Type a code'],
      ],
      [
        ['label', 'Loading'],
        ['mask', '999'],
        ['loading', true],
      ],
      [
        ['label', 'Invalid'],
        ['mask', '999'],
        ['error-text', 'Code not found'],
      ],
      [
        ['label', 'Bad value'],
        ['mask', '999'],
        ['default-value', 'abc'],
      ],
    ],
    readout: (f) =>
      `${f[0]!.completion} ${f[1]!.loading} ${f[2]!.validationMessage} [${f[3]!.value}]`,
    check: { expect: 'empty true Code not found []' },
  },
);
