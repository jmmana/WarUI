import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F02',
  'React integration',
  'The React wrapper takes props, a ref and event props; controlled and uncontrolled both work.',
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
    },
    check: { type: '12', expect: 'value=12' },
  },
);
