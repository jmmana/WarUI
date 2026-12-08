import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F08',
  'Typed API and events',
  'Events carry typed details.',
  {
    fields: [
      [
        ['label', 'Typed events'],
        ['value', '1'],
        ['show-spinners', true],
        ['testing', true],
      ],
    ],
    readout: (f) =>
      JSON.stringify(
        f[0]!.eventLog
          ?.filter((e: { name: string }) => e.name === 'war-change')
          .at(-1)?.detail,
      ) ?? 'step the value',
  },
);
