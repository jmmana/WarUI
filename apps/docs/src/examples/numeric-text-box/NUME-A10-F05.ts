import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F05',
  'Blazor integration',
  'Use the Blazor component with @bind-Value.',
  {
    fields: [
      [
        ['label', 'blazor binding'],
        ['value', '1'],
        ['show-spinners', true],
      ],
    ],
    readout: (f) => `bound value: ${f[0]!.value}`,
    sources: { blazor: `<WarNumericTextBox @bind-Value="Qty" />` },
  },
);
