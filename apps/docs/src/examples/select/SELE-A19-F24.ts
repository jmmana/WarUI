import { inSelectEdgeZone } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F24',
  'Edge-Gesture Conflict Protection',
  'Touches in the edge zone are ignored.',
  {
    attributes: [['label', 'Edge-Gesture Conflict Protection']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `edge: ${String(inSelectEdgeZone(5, 400))}, middle: ${String(inSelectEdgeZone(200, 400))}`,
  },
);
