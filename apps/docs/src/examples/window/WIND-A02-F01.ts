import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F01',
  title: 'Drag by the title bar',
  description:
    'Mouse, touch and pen drag by the title bar, held inside the boundary.',
  expected: 'Drag the title: the window cannot leave the stage.',
  events: ['war-move'],
});
