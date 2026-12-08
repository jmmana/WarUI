import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F11',
  'Live preview of formatted result',
  'A preview shows how the value reads and what will be sent, updating while typing.',
  {
    fields: [
      [
        ['preset', 'phone'],
        ['preview', 'Shown {value} / sent {typed}'],
      ],
    ],
    readout: ([f]) => part(f!, 'preview'),
    check: {
      type: '5550100199',
      expect: 'Shown (555) 010-0199 / sent +15550100199',
    },
  },
);
