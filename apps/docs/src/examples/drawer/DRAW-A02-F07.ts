import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F07',
  title: 'after-open and after-close',
  description:
    'Fire once when a transition completes, after focus is restored on close.',
  expected:
    'Open and close: one after event each, logged after the animation ends.',
});
