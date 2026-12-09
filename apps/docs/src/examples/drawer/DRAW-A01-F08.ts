import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F08',
  title: 'Content behavior: overlay',
  description: 'content-behavior="overlay" on a persistent drawer.',
  expected: 'The panel covers the page; the page does not move.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
    ['content-behavior', 'overlay'],
  ],
});
