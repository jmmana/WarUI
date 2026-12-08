import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A05-F03',
  'Events for input, change and commit',
  'war-input, war-change and war-commit report typing and commits.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['testing', true],
      ],
    ],
    readout: (f) =>
      f[0]!.eventLog
        ?.slice(-6)
        .map((e: { name: string }) => e.name)
        .join(', ') || 'Type a number and press Enter.',
  },
);
