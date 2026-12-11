import { isSelectTap } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F03',
  'Tap vs Scroll Disambiguation',
  'Only a short, small touch is a tap.',
  {
    attributes: [['label', 'Tap vs Scroll Disambiguation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `tap: ${String(isSelectTap({ x: 0, y: 0, time: 0 }, { x: 2, y: 2, time: 90 }))}, drag: ${String(isSelectTap({ x: 0, y: 0, time: 0 }, { x: 0, y: 60, time: 90 }))}`,
  },
);
