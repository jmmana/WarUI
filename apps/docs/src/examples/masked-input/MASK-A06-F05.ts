import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F05',
  'Frameworks and wrappers',
  'The generated wrappers bind the value the way each framework expects; plain scripts use the element.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
      ],
    ],
    readout: state,
    sources: {
      react: `import { WarMaskedInput } from '@warlockcode/warui-react';

<WarMaskedInput label="Code" mask="999-999" value={code}
  onValueChange={(e) => setCode((e.detail as { value: string }).value)} />`,
      angular: `<war-masked-input-angular label="Code" mask="999-999" [formControl]="code" />`,
      vue: `<WarMaskedInput label="Code" mask="999-999" v-model="code" />`,
      blazor: `<WarMaskedInput Label="Code" Mask="999-999" @bind-Value="code" />`,
    },
    check: { type: '12', expect: 'value=12' },
  },
);
