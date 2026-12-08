import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A05-F12',
  'Testing and debugging helpers',
  'Diagnostics and stable test ids for tests.',
  {
    fields: [
      [
        ['label', 'Under test'],
        ['testing', true],
        ['value', '2'],
      ],
    ],
    readout: (f) =>
      JSON.stringify(f[0]!.getDiagnostics?.(), [
        'value',
        'text',
        'dirty',
        'touched',
        'focused',
        'invalid',
      ]),
  },
);
