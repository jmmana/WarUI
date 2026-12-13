import { selectPositionCoordinates } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F18',
  'Positioning strategy: absolute vs fixed',
  'Coordinates for each strategy from the same anchor.',
  {
    attributes: [['label', 'Positioning strategy: absolute vs fixed']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        ['fixed', 'absolute'].map((s) =>
          selectPositionCoordinates(
            s as 'fixed',
            { top: 200, bottom: 230, left: 120, right: 300 },
            { top: 100, left: 20 },
          ),
        ),
      ),
  },
);
