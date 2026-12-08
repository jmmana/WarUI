import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A11-F10',
  'Test hooks and stable selectors',
  'data-testid, getState() and the event log.',
  {
    fields: [
      [
        ['label', 'Testable'],
        ['testing', true],
        ['value', '1'],
        ['show-spinners', true],
      ],
    ],
    readout: (f) =>
      `getState(): ${JSON.stringify(f[0]!.getState?.())}\neventLog: ${f[0]!.eventLog
        ?.map((e: { name: string }) => e.name)
        .slice(-4)
        .join(', ')}`,
  },
);
