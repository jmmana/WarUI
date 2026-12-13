import { nearestSelectSnap } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F17',
  'Bottom-Sheet Snap Points',
  'The sheet settles at the nearest snap point.',
  {
    attributes: [['label', 'Bottom-Sheet Snap Points']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `300 of 600: ${nearestSelectSnap(300, 600)}, 560 of 600: ${nearestSelectSnap(560, 600)}`,
  },
);
