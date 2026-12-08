import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F02',
  'Custom character classes',
  'The host defines H as a hexadecimal class that upper-cases what is typed.',
  {
    fields: [[['mask', 'HHHH-HHHH']]],
    props: () => ({
      maskDefinitions: {
        H: {
          pattern: /[0-9A-F]/,
          transform: (c: string) => c.toUpperCase(),
          label: 'hex digit',
        },
      },
    }),
    readout: state,
    check: { type: 'a1zzf90b2c', expect: 'value=A1F9-0B2C' },
  },
);
