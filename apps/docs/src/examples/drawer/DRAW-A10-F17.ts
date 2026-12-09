import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F17',
  title: 'Runtime direction switching while open',
  description: 'Changing dir moves an open drawer.',
  expected: 'Toggle: the open drawer changes side.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
  ],
  inside: [
    ['Toggle direction', (d) => (d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl')],
  ],
});
