import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A07-F01',
  'Role and accessible name',
  'A spin button named by its label.',
  {
    fields: [
      [
        ['label', 'Quantity'],
        ['description', 'Whole units'],
      ],
    ],
    readout: (f) =>
      `role=${f[0]!.shadowRoot?.querySelector('input')?.getAttribute('role')}, name: Quantity, description: Whole units`,
  },
);
