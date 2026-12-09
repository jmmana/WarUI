import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F06',
  title: 'Focus trap in modal drawers',
  description: 'Tab stays within the open modal drawer.',
  expected: 'Tab repeatedly: focus never reaches the page behind.',
  inside: [['Another control', () => {}]],
});
