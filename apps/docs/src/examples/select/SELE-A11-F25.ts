import { selectTouchIntent } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F25',
  'Touch open and dismiss behaviour',
  'A tap opens; a scroll beyond the threshold does not.',
  {
    attributes: [['label', 'Touch open and dismiss behaviour']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectTouchIntent({ x: 0, y: 0 }, { x: 2, y: 3 }),
        selectTouchIntent({ x: 0, y: 0 }, { x: 2, y: 40 }),
      ]),
  },
);
