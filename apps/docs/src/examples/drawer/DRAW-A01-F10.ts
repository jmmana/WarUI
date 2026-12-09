import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F10',
  title: 'Content behavior: shrink',
  description: 'content-behavior="shrink" on a persistent drawer.',
  expected: 'The page narrows to make room for the drawer.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
    ['content-behavior', 'shrink'],
  ],
});
