import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F04',
  'Screen-reader announcements',
  'Completion, refusals and mode changes are announced politely; announcements can be turned off.',
  {
    fields: [[['mask', '99']]],
    controls: [
      {
        name: 'level',
        label: 'Announcements',
        type: 'select',
        default: 'polite',
        options: ['polite', 'off'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ announceLevel: String(v['level']) as 'polite' }),
    readout: ([f]) => part(f!, 'mask-announcer'),
    check: { type: '12', expect: 'Complete' },
  },
);
