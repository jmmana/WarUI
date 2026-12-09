import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F08',
  'Typed API and events',
  'Properties, methods and event details ship with TypeScript types.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
      ],
    ],
    readout: state,
    sources: {
      html: `import type { WarMaskedInput, WarMaskedInputDetail } from '@warlockcode/warui';

const field = document.querySelector<WarMaskedInput>('war-masked-input')!;
field.addEventListener('war-complete', (e) => {
  const { raw, typed } = (e as CustomEvent<WarMaskedInputDetail>).detail;
});`,
    },
    check: { type: '12', expect: 'value=12' },
  },
);
