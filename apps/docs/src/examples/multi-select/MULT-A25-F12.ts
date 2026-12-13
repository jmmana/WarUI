import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F12',
  'Manual screen reader audit matrix',
  'Records manual results per screen reader and browser; nothing is claimed here until it has been run.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [
      [
        'Scenarios',
        () => ({
          readers: ['NVDA', 'JAWS', 'VoiceOver', 'TalkBack'],
          status: 'manual results not recorded yet',
        }),
      ],
    ],
  },
);
