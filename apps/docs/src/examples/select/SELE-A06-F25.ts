import { selectRemoteWindow } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F25',
  'Random-access remote list with virtual scrolling',
  'With a server total the list is sized in full and only the visible window is requested.',
  {
    attributes: [['label', 'Random-access remote list with virtual scrolling']],
    options: ['One', 'Two', 'Three'],
    state: () => JSON.stringify(selectRemoteWindow(4000, 240, 32, 250000)),
  },
);
