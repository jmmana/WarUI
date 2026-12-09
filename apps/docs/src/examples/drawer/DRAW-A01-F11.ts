import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F11',
  title: 'Content behavior: reveal',
  description: 'content-behavior="reveal" on a persistent drawer.',
  expected: 'The panel stays still while the page slides away to uncover it.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
    ['content-behavior', 'reveal'],
  ],
});
