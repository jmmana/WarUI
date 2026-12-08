import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F11',
  'Mask composition and nesting',
  'A date and time mask is composed from reusable day, month and clock blocks.',
  {
    fields: [[['mask', '<date> <clock>']]],
    props: () => ({
      blocks: {
        date: '<dd>/<mo>/9999',
        clock: '<hh>:<mm>',
        dd: { range: [1, 31] },
        mo: { range: [1, 12] },
        hh: { range: [0, 23] },
        mm: { range: [0, 59] },
      },
    }),
    readout: state,
    check: { type: '050620301415', expect: 'value=05/06/2030 14:15' },
  },
);
