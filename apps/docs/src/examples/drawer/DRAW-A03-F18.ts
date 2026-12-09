import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F18',
  title: 'Keyboard and Screen-Reader Snap Control',
  description: 'The handle is a separator that screen readers can drive.',
  expected:
    'Focus the top bar: arrows, Home, End and Enter move between stops; its value text names the stop.',
  attributes: [
    ['placement', 'bottom'],
    ['snap-points', '25%,50%,90%'],
    ['resizable', true],
  ],
});
