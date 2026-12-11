import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F08',
  'Touch target sizing and density modes',
  'touch-targets gives options, the chevron and tag controls a minimum 44px hit area.',
  [
    ['touch-targets', ''],
    ['chevron', ''],
  ],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Measure first option',
        (f) => ({
          blockSize: f.shadowRoot
            ?.querySelector('[role=option]')
            ?.getBoundingClientRect().height,
        }),
      ],
    ],
  },
);
