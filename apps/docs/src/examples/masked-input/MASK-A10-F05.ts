import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F05',
  'Blazor integration',
  'The Blazor component binds the value and raises callbacks.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
      ],
    ],
    readout: state,
    sources: {
      blazor: `<WarMaskedInput Label="Code" Mask="999-999" @bind-Value="code" />`,
    },
    check: { type: '12', expect: 'value=12' },
  },
);
