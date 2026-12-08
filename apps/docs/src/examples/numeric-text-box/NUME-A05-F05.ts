import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A05-F05',
  'Grid and table cell editing',
  'Enter and Tab commit and ask the grid to move.',
  {
    fields: [
      [
        ['label', 'Cell'],
        ['cell', true],
        ['value', '7'],
        ['testing', true],
      ],
    ],
    readout: (f) =>
      `move: ${f[0]!.eventLog?.filter((e: { name: string }) => e.name === 'war-cell-move').at(-1)?.detail.direction ?? 'press Enter or Tab'}`,
  },
);
