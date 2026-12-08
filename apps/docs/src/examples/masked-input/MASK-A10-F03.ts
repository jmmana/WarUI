import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F03',
  'Angular integration',
  'The standalone Angular component binds inputs, outputs and form controls.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
      ],
    ],
    readout: state,
    sources: {
      angular: `import { WarMaskedInput } from '@warlockcode/warui-angular';

<war-masked-input-angular label="Code" mask="999-999" [formControl]="code" />`,
    },
    check: { type: '12', expect: 'value=12' },
  },
);
