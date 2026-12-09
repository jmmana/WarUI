import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F20',
  title: 'Keyboard and assistive-technology equivalents for every gesture',
  description: 'Every gesture has a button or key.',
  expected:
    'Open with the button, close with Escape or the close button, resize with arrows on the separator.',
  attributes: [
    ['swipe-to-close', true],
    ['resizable', true],
  ],
});
