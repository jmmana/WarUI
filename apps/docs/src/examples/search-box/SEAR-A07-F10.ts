import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A07-F10',
  'Reduced motion',
  'Motion follows the system preference and can be forced.',
  {
    attributes: [
      ['label', 'Search'],
      ['animated', true],
      ['loading', true],
      ['motion', 'auto'],
    ],
    actions: [
      [
        'motion="auto"',
        (box) => {
          box.motion = 'auto';
        },
      ],
      [
        'motion="reduce"',
        (box) => {
          box.motion = 'reduce';
        },
      ],
      [
        'motion="full"',
        (box) => {
          box.motion = 'full';
        },
      ],
    ],
    readout: (box) => `motion: ${box.motion}`,
  },
);
