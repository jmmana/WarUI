import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states for screenshot and accessibility checks, plus an opt-in diagnostics panel.',
  {
    fields: [
      [
        ['label', 'Empty'],
        ['mask', '99'],
      ],
      [
        ['label', 'Partial'],
        ['mask', '99'],
        ['default-value', '1'],
      ],
      [
        ['label', 'Complete'],
        ['mask', '99'],
        ['default-value', '12'],
      ],
      [
        ['label', 'Disabled'],
        ['mask', '99'],
        ['disabled', true],
      ],
      [
        ['label', 'Invalid'],
        ['mask', '99'],
        ['error-text', 'Wrong'],
        ['debug', true],
      ],
    ],
    readout: (f) => f.map((x) => x.completion).join(','),
    check: { expect: 'empty,partial,complete,empty,empty' },
  },
);
