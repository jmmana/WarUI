import { selectCollisionArea } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F13',
  'Custom collision boundary',
  'Flip and shift inside a grid viewport, not the window.',
  {
    attributes: [['label', 'Custom collision boundary']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectCollisionArea(
          { top: 0, left: 0, bottom: 800, right: 1000 },
          { top: 100, left: 50, bottom: 500, right: 900 },
        ),
      ),
  },
);
